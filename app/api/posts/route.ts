import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/session";
import { createPost, listFeedPosts } from "@/lib/data/posts";
import { createPostSchema } from "@/lib/validations";

const cursorSchema = z
  .object({
    createdAt: z.iso.datetime({ offset: true }).or(z.iso.datetime()),
    id: z.uuid(),
  })
  .nullable();

export async function GET(request: NextRequest) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const cursorParam = searchParams.get("cursor");
  const limitParam = Number(searchParams.get("limit") ?? 10);
  const limit = Number.isFinite(limitParam)
    ? Math.min(Math.max(limitParam, 1), 30)
    : 10;

  let cursor: { createdAt: Date; id: string } | null = null;
  if (cursorParam) {
    try {
      const parsed = cursorSchema.parse(JSON.parse(cursorParam));
      cursor = parsed ? { createdAt: new Date(parsed.createdAt), id: parsed.id } : null;
    } catch {
      return NextResponse.json({ error: "Invalid cursor" }, { status: 400 });
    }
  }

  const { items, nextCursor } = await listFeedPosts({
    viewerId: session.user.id,
    cursor,
    limit,
  });

  return NextResponse.json({
    items,
    nextCursor: nextCursor
      ? JSON.stringify({ createdAt: nextCursor.createdAt.toISOString(), id: nextCursor.id })
      : null,
  });
}

export async function POST(request: NextRequest) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  if (!parsed.data.content && !parsed.data.imageUrl) {
    return NextResponse.json(
      { error: "Add a caption or an image before posting" },
      { status: 422 }
    );
  }

  const post = await createPost({
    authorId: session.user.id,
    content: parsed.data.content,
    imageUrl: parsed.data.imageUrl || null,
    visibility: parsed.data.visibility,
  });

  return NextResponse.json(
    {
      ...post,
      author: {
        id: session.user.id,
        name: session.user.name,
        firstName: (session.user as { firstName?: string }).firstName,
        lastName: (session.user as { lastName?: string }).lastName,
        image: session.user.image,
      },
      isLiked: false,
    },
    { status: 201 }
  );
}
