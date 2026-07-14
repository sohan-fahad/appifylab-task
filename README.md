# Buddy Script — Social Feed

A small social feed app (auth + posts + comments/replies + likes + public/private
visibility) built with Next.js App Router, converted from the provided
`login.html` / `registration.html` / `feed.html` templates.

## Stack

- **Next.js 16** (App Router, Route Handlers) — note: this project pins a
  pre-release Next.js where `middleware.ts` is renamed to `proxy.ts`. See
  `proxy.ts`.
- **shadcn/ui** for every UI primitive (button, form, input, dialog, select,
  avatar, etc.) — this shadcn version is built on **Base UI** instead of
  Radix.
- **Drizzle ORM** + **Neon Postgres** (`@neondatabase/serverless`, pooled
  websocket driver) as the database layer.
- **Better Auth** (email/password) for authentication, with `firstName` /
  `lastName` registered as additional user fields.
- **TanStack Query** for all server-state (feed, comments, likers), with
  optimistic updates for likes and post/comment creation.
- **Zustand** for local UI state that doesn't belong on the server: which
  post's comment thread is expanded, and which "liked by" dialog is open.
- **React Hook Form + Zod** for every form, with the same Zod schema reused
  for server-side validation in the Route Handlers.

## Getting started

1. Copy `.env.example` to `.env.local` and fill in:
   - `DATABASE_URL` — a Neon Postgres connection string.
   - `BETTER_AUTH_SECRET` — `openssl rand -base64 32`.
   - `BETTER_AUTH_URL` / `NEXT_PUBLIC_APP_URL` — `http://localhost:3000` locally.
   - `BLOB_READ_WRITE_TOKEN` — only needed for image uploads on posts (create
     a store at vercel.com/dashboard/stores; the app still works without it,
     you just can't attach images).
2. Install deps and push the schema:
   ```bash
   pnpm install
   pnpm db:generate   # writes SQL migration files to ./drizzle
   pnpm db:migrate    # applies them to DATABASE_URL
   ```
3. `pnpm dev` and open `http://localhost:3000`.

## Data model

- `user` / `session` / `account` / `verification` — Better Auth's core
  schema, hand-written to match its Drizzle adapter exactly (rather than
  generated), with `firstName`/`lastName` added as real columns.
- `posts` — `visibility` is `public | private`. Private posts are only ever
  returned to their author; this is enforced in the data-access layer
  (`lib/data/posts.ts`), not just hidden in the UI.
- `comments` — replies are **not** a separate table. A reply is a comment
  whose `parentId` points at its parent. When replying to a reply, the UI
  still attaches the new row to the original top-level comment, so the tree
  never grows past two levels — this keeps rendering and querying simple
  without limiting how many people can reply.
- `post_likes` / `comment_likes` — one row per (user, target), enforced with
  a unique index, so "like" is idempotent and "who liked this" is a plain
  indexed lookup.
- `posts.likeCount` / `posts.commentCount` / `comments.likeCount` are
  **denormalized counters**, updated inside the same transaction as the
  like/unlike/comment-create mutation. The feed and comment lists never run
  a `COUNT(*)` — this is the main concession to "design for millions of
  posts and reads."
- The feed query is **keyset-paginated** (`createdAt`/`id` cursor, not
  `OFFSET`) against a `(visibility, createdAt desc)` index, so page 500 is as
  cheap as page 1.
- `connections` — one row per pair and direction
  (`requesterId` → `recipientId`, status `pending | accepted | declined`),
  with a unique index on the pair and covering indexes on
  `(recipient, status)` / `(requester, status)`. Sending a request to someone
  who already requested you accepts their request instead of creating a
  mirror row — this runs inside a **database transaction** so two concurrent
  "Connect" clicks can't create a duplicate or a half-accepted state.
- `user.name` has a **`pg_trgm` GIN index** (`drizzle/0003_user_search_index.sql`)
  so the header's people search (`ILIKE '%term%'`) stays an index scan instead
  of a sequential scan as the user table grows.

## People search + connect (site header)

The header search input opens a live dropdown of matching users:

- Typing is debounced (300 ms, `useDebouncedValue`) before hitting
  `GET /api/users/search?q=…`, and results are cached for 30 s per term
  by TanStack Query (`useUserSearch`), so keystrokes don't hammer the server.
- The endpoint is session-guarded, validates `q` with Zod (trimmed, 1–100
  chars), escapes `%`/`_`/`\` before building the `ILIKE` pattern, excludes
  the viewer, caps results at 8, and orders prefix matches first.
- Each result carries the viewer's relationship to that user
  (`none | pending_sent | pending_received | connected`), computed in one
  joined query in `lib/data/users.ts` — so the dropdown can show
  **Connect** / **Requested** / **Accept** / **Connected** instead of a
  dumb "Connect" that errors on duplicates.
- Sending a request from the dropdown updates the button optimistically and
  invalidates the search + incoming-request caches, so the header badge and
  Friend Requests menu stay in sync.

### Shared building blocks (DRY)

The search/connect UI reuses the same pieces everywhere instead of
copy-pasting markup:

- `components/ui/search-input.tsx` — the icon + input combo (header search,
  friends search).
- `components/shared/user-summary.tsx` — avatar + name + headline row
  (search dropdown, Suggested People, You Might Like, Your Friends).
- `components/shared/connect-button.tsx` — the full connect state machine
  with optimistic UI (search dropdown, Suggested People, You Might Like).

## Auth

Better Auth issues an HTTP-only session cookie. `proxy.ts` does a cheap,
cookie-presence-only redirect for `/feed` vs `/login`/`/register` (per
Next.js's own guidance, Proxy should never hit the database). The actual
authorization check — is there a valid session, does the viewer own this
private post — happens again in `lib/session.ts` and `lib/data/posts.ts` on
every Server Component and Route Handler, since Proxy is a UX optimization,
not a security boundary.

## Known simplifications

- Comments/replies for a post are fetched in one request rather than
  paginated — fine for a demo feed, would need its own cursor for posts with
  very large comment counts.
- Image uploads go to Vercel Blob; there's no separate media/attachment
  table, an image is just a URL on the post.
- No email verification / password reset, per the task's scope.
