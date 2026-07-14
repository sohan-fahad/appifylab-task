import "server-only";

import { and, desc, eq, ilike, ne, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { comments, connections, posts, postLikes, user } from "@/lib/db/schema";
import type { ConnectionState, UserSearchResult } from "@/lib/types";

const profileColumns = {
  id: user.id,
  name: user.name,
  firstName: user.firstName,
  lastName: user.lastName,
  image: user.image,
  headline: user.headline,
  createdAt: user.createdAt,
} as const;

type Actor = {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  image: string | null;
  headline: string | null;
  createdAt: Date;
};

export type Notification =
  | { type: "like"; id: string; actor: Actor; postId: string; createdAt: Date }
  | {
      type: "comment";
      id: string;
      actor: Actor;
      postId: string;
      content: string;
      createdAt: Date;
    };

function toConnectionState({
  status,
  requesterId,
  viewerId,
}: {
  status: "pending" | "accepted" | "declined" | null;
  requesterId: string | null;
  viewerId: string;
}): ConnectionState {
  if (status === "accepted") return "connected";
  if (status === "pending") {
    return requesterId === viewerId ? "pending_sent" : "pending_received";
  }
  return "none";
}

function escapeLikePattern(value: string) {
  return value.replace(/[\\%_]/g, "\\$&");
}

export async function searchUsers({
  viewerId,
  query,
  limit = 8,
}: {
  viewerId: string;
  query: string;
  limit?: number;
}): Promise<UserSearchResult[]> {
  const term = escapeLikePattern(query.trim());
  if (!term) return [];

  const rows = await db
    .select({
      profile: {
        id: user.id,
        name: user.name,
        firstName: user.firstName,
        lastName: user.lastName,
        image: user.image,
        headline: user.headline,
      },
      connectionStatus: connections.status,
      connectionRequesterId: connections.requesterId,
    })
    .from(user)
    .leftJoin(
      connections,
      or(
        and(eq(connections.requesterId, viewerId), eq(connections.recipientId, user.id)),
        and(eq(connections.requesterId, user.id), eq(connections.recipientId, viewerId))
      )
    )
    .where(and(ne(user.id, viewerId), ilike(user.name, `%${term}%`)))
    .orderBy(
      sql`case when ${user.name} ilike ${`${term}%`} then 0 else 1 end`,
      user.name
    )
    .limit(limit);

  return rows.map(({ profile, connectionStatus, connectionRequesterId }) => ({
    profile,
    connectionState: toConnectionState({
      status: connectionStatus,
      requesterId: connectionRequesterId,
      viewerId,
    }),
  }));
}

export async function listNotifications({
  viewerId,
  limit = 8,
}: {
  viewerId: string;
  limit?: number;
}) {
  const likeRows = await db
    .select({
      id: postLikes.id,
      postId: postLikes.postId,
      createdAt: postLikes.createdAt,
      actor: profileColumns,
    })
    .from(postLikes)
    .innerJoin(posts, eq(posts.id, postLikes.postId))
    .innerJoin(user, eq(user.id, postLikes.userId))
    .where(and(eq(posts.authorId, viewerId), ne(postLikes.userId, viewerId)))
    .orderBy(desc(postLikes.createdAt))
    .limit(limit);

  const commentRows = await db
    .select({
      id: comments.id,
      postId: comments.postId,
      content: comments.content,
      createdAt: comments.createdAt,
      actor: profileColumns,
    })
    .from(comments)
    .innerJoin(posts, eq(posts.id, comments.postId))
    .innerJoin(user, eq(user.id, comments.authorId))
    .where(and(eq(posts.authorId, viewerId), ne(comments.authorId, viewerId)))
    .orderBy(desc(comments.createdAt))
    .limit(limit);

  const notifications: Notification[] = [
    ...likeRows.map((row) => ({ type: "like" as const, ...row })),
    ...commentRows.map((row) => ({ type: "comment" as const, ...row })),
  ];

  return notifications
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);
}
