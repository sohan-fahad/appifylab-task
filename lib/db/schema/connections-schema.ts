import { pgTable, text, timestamp, uuid, pgEnum, index, uniqueIndex } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { user } from "./auth-schema";

export const connectionStatusEnum = pgEnum("connection_status", [
  "pending",
  "accepted",
  "declined",
]);

export const connections = pgTable(
  "connections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    requesterId: text("requester_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    recipientId: text("recipient_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    status: connectionStatusEnum("status").notNull().default("pending"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("connections_requester_recipient_idx").on(
      table.requesterId,
      table.recipientId
    ),
    index("connections_recipient_status_idx").on(table.recipientId, table.status),
    index("connections_requester_status_idx").on(table.requesterId, table.status),
  ]
);

export const connectionsRelations = relations(connections, ({ one }) => ({
  requester: one(user, { fields: [connections.requesterId], references: [user.id] }),
  recipient: one(user, { fields: [connections.recipientId], references: [user.id] }),
}));
