import "server-only";

import { and, desc, eq, ne, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { connections, user } from "@/lib/db/schema";
import type { Profile } from "@/lib/types";

const profileColumns = {
  id: user.id,
  name: user.name,
  firstName: user.firstName,
  lastName: user.lastName,
  image: user.image,
  headline: user.headline,
} as const;

export type { Profile };

export async function listSuggestedUsers({
  viewerId,
  limit = 8,
}: {
  viewerId: string;
  limit?: number;
}): Promise<Profile[]> {
  const noExistingConnection = sql`not exists (
    select 1 from ${connections} c
    where (c.requester_id = ${viewerId} and c.recipient_id = ${user.id})
       or (c.requester_id = ${user.id} and c.recipient_id = ${viewerId})
  )`;

  return db
    .select(profileColumns)
    .from(user)
    .where(and(ne(user.id, viewerId), noExistingConnection))
    .orderBy(sql`random()`)
    .limit(limit);
}

export type Friend = { connectionId: string; since: Date; profile: Profile };

export async function listFriends({
  viewerId,
  limit = 20,
}: {
  viewerId: string;
  limit?: number;
}): Promise<Friend[]> {
  const asRequester = await db
    .select({ connectionId: connections.id, since: connections.updatedAt, profile: profileColumns })
    .from(connections)
    .innerJoin(user, eq(user.id, connections.recipientId))
    .where(and(eq(connections.requesterId, viewerId), eq(connections.status, "accepted")));

  const asRecipient = await db
    .select({ connectionId: connections.id, since: connections.updatedAt, profile: profileColumns })
    .from(connections)
    .innerJoin(user, eq(user.id, connections.requesterId))
    .where(and(eq(connections.recipientId, viewerId), eq(connections.status, "accepted")));

  return [...asRequester, ...asRecipient]
    .sort((a, b) => b.since.getTime() - a.since.getTime())
    .slice(0, limit);
}

export type IncomingRequest = { id: string; createdAt: Date; requester: Profile };

export async function listIncomingRequests({
  viewerId,
  limit = 10,
}: {
  viewerId: string;
  limit?: number;
}): Promise<IncomingRequest[]> {
  return db
    .select({ id: connections.id, createdAt: connections.createdAt, requester: profileColumns })
    .from(connections)
    .innerJoin(user, eq(user.id, connections.requesterId))
    .where(and(eq(connections.recipientId, viewerId), eq(connections.status, "pending")))
    .orderBy(desc(connections.createdAt))
    .limit(limit);
}

export async function sendConnectionRequest({
  requesterId,
  recipientId,
}: {
  requesterId: string;
  recipientId: string;
}) {
  if (requesterId === recipientId) {
    return null;
  }

  return db.transaction(async (tx) => {
    const [reverse] = await tx
      .select({ id: connections.id, status: connections.status })
      .from(connections)
      .where(
        and(eq(connections.requesterId, recipientId), eq(connections.recipientId, requesterId))
      )
      .limit(1);

    if (reverse) {
      if (reverse.status !== "pending") return null;
      const [updated] = await tx
        .update(connections)
        .set({ status: "accepted", updatedAt: new Date() })
        .where(eq(connections.id, reverse.id))
        .returning();
      return updated ?? null;
    }

    const [created] = await tx
      .insert(connections)
      .values({ requesterId, recipientId, status: "pending" })
      .onConflictDoNothing()
      .returning();

    return created ?? null;
  });
}

export async function respondToConnectionRequest({
  connectionId,
  recipientId,
  action,
}: {
  connectionId: string;
  recipientId: string;
  action: "accept" | "decline";
}) {
  const [updated] = await db
    .update(connections)
    .set({ status: action === "accept" ? "accepted" : "declined", updatedAt: new Date() })
    .where(
      and(
        eq(connections.id, connectionId),
        eq(connections.recipientId, recipientId),
        eq(connections.status, "pending")
      )
    )
    .returning();

  return updated ?? null;
}
