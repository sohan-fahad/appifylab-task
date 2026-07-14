import "server-only";

import { and, desc, eq, inArray, lt, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { comments, commentLikes, postLikes, posts, user } from "@/lib/db/schema";

const authorColumns = {
  id: user.id,
  name: user.name,
  firstName: user.firstName,
  lastName: user.lastName,
  image: user.image,
} as const;

export type FeedPost = Awaited<ReturnType<typeof listFeedPosts>>["items"][number];

export async function listFeedPosts({
  viewerId,
  cursor,
  limit = 10,
}: {
  viewerId: string;
  cursor?: { createdAt: Date; id: string } | null;
  limit?: number;
}) {
  const visibilityFilter = or(
    eq(posts.visibility, "public"),
    and(eq(posts.visibility, "private"), eq(posts.authorId, viewerId))
  );

  const cursorFilter = cursor
    ? or(
      lt(posts.createdAt, cursor.createdAt),
      and(eq(posts.createdAt, cursor.createdAt), lt(posts.id, cursor.id))
    )
    : undefined;

  const rows = await db
    .select({
      id: posts.id,
      content: posts.content,
      imageUrl: posts.imageUrl,
      visibility: posts.visibility,
      likeCount: posts.likeCount,
      commentCount: posts.commentCount,
      createdAt: posts.createdAt,
      author: authorColumns,
    })
    .from(posts)
    .innerJoin(user, eq(user.id, posts.authorId))
    .where(cursorFilter ? and(visibilityFilter, cursorFilter) : visibilityFilter)
    .orderBy(desc(posts.createdAt), desc(posts.id))
    .limit(limit + 1);

  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : rows;

  const postIds = page.map((p) => p.id);
  const likedPostIds = postIds.length
    ? new Set(
      (
        await db
          .select({ postId: postLikes.postId })
          .from(postLikes)
          .where(and(inArray(postLikes.postId, postIds), eq(postLikes.userId, viewerId)))
      ).map((r) => r.postId)
    )
    : new Set<string>();

  const items = page.map((p) => ({
    ...p,
    isLiked: likedPostIds.has(p.id),
  }));

  const last = page.at(-1);

  return {
    items,
    nextCursor: hasMore && last ? { createdAt: last.createdAt, id: last.id } : null,
  };
}

export async function createPost(input: {
  authorId: string;
  content: string;
  imageUrl?: string | null;
  visibility: "public" | "private";
}) {
  const [post] = await db
    .insert(posts)
    .values({
      authorId: input.authorId,
      content: input.content,
      imageUrl: input.imageUrl || null,
      visibility: input.visibility,
    })
    .returning();

  return post;
}

export async function getPostVisibility(postId: string) {
  const [post] = await db
    .select({ id: posts.id, authorId: posts.authorId, visibility: posts.visibility })
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);

  return post ?? null;
}

export async function assertPostVisibleTo(postId: string, viewerId: string) {
  const post = await getPostVisibility(postId);
  if (!post) return null;
  if (post.visibility === "private" && post.authorId !== viewerId) {
    return null;
  }
  return post;
}

export async function likePost(postId: string, userId: string) {
  await db.transaction(async (tx) => {
    const inserted = await tx
      .insert(postLikes)
      .values({ postId, userId })
      .onConflictDoNothing()
      .returning({ id: postLikes.id });

    if (inserted.length > 0) {
      await tx
        .update(posts)
        .set({ likeCount: sql`${posts.likeCount} + 1` })
        .where(eq(posts.id, postId));
    }
  });
}

export async function unlikePost(postId: string, userId: string) {
  await db.transaction(async (tx) => {
    const deleted = await tx
      .delete(postLikes)
      .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)))
      .returning({ id: postLikes.id });

    if (deleted.length > 0) {
      await tx
        .update(posts)
        .set({ likeCount: sql`greatest(${posts.likeCount} - 1, 0)` })
        .where(eq(posts.id, postId));
    }
  });
}

export async function listPostLikers(postId: string) {
  return db
    .select({ ...authorColumns, likedAt: postLikes.createdAt })
    .from(postLikes)
    .innerJoin(user, eq(user.id, postLikes.userId))
    .where(eq(postLikes.postId, postId))
    .orderBy(desc(postLikes.createdAt));
}

export async function listCommentsForPost(postId: string, viewerId: string) {
  const rows = await db
    .select({
      id: comments.id,
      postId: comments.postId,
      parentId: comments.parentId,
      content: comments.content,
      likeCount: comments.likeCount,
      createdAt: comments.createdAt,
      author: authorColumns,
    })
    .from(comments)
    .innerJoin(user, eq(user.id, comments.authorId))
    .where(eq(comments.postId, postId))
    .orderBy(comments.createdAt);

  const commentIds = rows.map((c) => c.id);
  const likedCommentIds = commentIds.length
    ? new Set(
      (
        await db
          .select({ commentId: commentLikes.commentId })
          .from(commentLikes)
          .where(
            and(inArray(commentLikes.commentId, commentIds), eq(commentLikes.userId, viewerId))
          )
      ).map((r) => r.commentId)
    )
    : new Set<string>();

  return rows.map((c) => ({ ...c, isLiked: likedCommentIds.has(c.id) }));
}

export async function createComment(input: {
  postId: string;
  authorId: string;
  content: string;
  parentId?: string | null;
}) {
  return db.transaction(async (tx) => {
    const [comment] = await tx
      .insert(comments)
      .values({
        postId: input.postId,
        authorId: input.authorId,
        content: input.content,
        parentId: input.parentId ?? null,
      })
      .returning();

    await tx
      .update(posts)
      .set({ commentCount: sql`${posts.commentCount} + 1` })
      .where(eq(posts.id, input.postId));

    return comment;
  });
}

export async function getComment(commentId: string) {
  const [comment] = await db
    .select({
      id: comments.id,
      postId: comments.postId,
      authorId: comments.authorId,
    })
    .from(comments)
    .where(eq(comments.id, commentId))
    .limit(1);

  return comment ?? null;
}

export async function likeComment(commentId: string, userId: string) {
  await db.transaction(async (tx) => {
    const inserted = await tx
      .insert(commentLikes)
      .values({ commentId, userId })
      .onConflictDoNothing()
      .returning({ id: commentLikes.id });

    if (inserted.length > 0) {
      await tx
        .update(comments)
        .set({ likeCount: sql`${comments.likeCount} + 1` })
        .where(eq(comments.id, commentId));
    }
  });
}

export async function unlikeComment(commentId: string, userId: string) {
  await db.transaction(async (tx) => {
    const deleted = await tx
      .delete(commentLikes)
      .where(and(eq(commentLikes.commentId, commentId), eq(commentLikes.userId, userId)))
      .returning({ id: commentLikes.id });

    if (deleted.length > 0) {
      await tx
        .update(comments)
        .set({ likeCount: sql`greatest(${comments.likeCount} - 1, 0)` })
        .where(eq(comments.id, commentId));
    }
  });
}

export async function listCommentLikers(commentId: string) {
  return db
    .select({ ...authorColumns, likedAt: commentLikes.createdAt })
    .from(commentLikes)
    .innerJoin(user, eq(user.id, commentLikes.userId))
    .where(eq(commentLikes.commentId, commentId))
    .orderBy(desc(commentLikes.createdAt));
}
