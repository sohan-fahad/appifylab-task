import { config } from "dotenv";

config({ path: ".env.local" });
config({ path: ".env" });

import { randomUUID } from "crypto";
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { and, eq, inArray, notInArray, sql } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import * as schema from "./schema/index";
import {
  user,
  account,
  posts,
  postLikes,
  comments,
  commentLikes,
  connections,
} from "./schema/index";

const SEED_PASSWORD = "12345678";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

const SEED_EMAIL_SUFFIX = "@buddyscript.seed";

const seedUsers = [
  {
    firstName: "Steve",
    lastName: "Jobs",
    headline: "CEO of Apple",
    image: "/images/people1.png",
  },
  {
    firstName: "Ryan",
    lastName: "Roslansky",
    headline: "CEO of LinkedIn",
    image: "/images/people2.png",
  },
  {
    firstName: "Dylan",
    lastName: "Field",
    headline: "CEO of Figma",
    image: "/images/people3.png",
  },
  {
    firstName: "Radovan",
    lastName: "Petrovic",
    headline: "Founder & CEO at Trophy",
    image: "/images/Avatar.png",
  },
  {
    firstName: "Karim",
    lastName: "Saif",
    headline: "Product Designer at Orbit",
    image: "/images/profile-1.png",
  },
  {
    firstName: "James",
    lastName: "Carter",
    headline: "Marketing Lead at Nova",
    image: "/images/man.png",
  },
  {
    firstName: "Amara",
    lastName: "Chen",
    headline: "Frontend Engineer at Lumen",
    image: "/images/chat_profile.png",
  },
  {
    firstName: "Lucas",
    lastName: "Meyer",
    headline: "Growth Lead at Northwind",
    image: "/images/chat_profile1.png",
  },
] as const;

const postBodies = [
  "Just shipped a redesign of our onboarding flow — conversion is already up 12% this week. Small UX tweaks really do compound.",
  "Spent the weekend hiking with the team offsite. Nothing like a change of scenery to reset the brain before a big launch.",
  "-Healthy Tracking App\nHere's an early look at the health tracker we've been building. Would love feedback from anyone who's used something similar.",
  "Hot take: the best roadmaps are the ones you're willing to throw away. Plans change, priorities shift — build for that.",
  "Coffee, laptop, and three hours of uninterrupted focus time. Best kind of Monday morning.",
  "We just crossed 10,000 active users on the beta. Huge thanks to everyone who tested early and sent brutal, honest feedback.",
  "Reading through old customer interviews again. It's wild how much clarity you get by just re-reading your own notes a month later.",
  "Hiring is hard, but hiring for curiosity over credentials has never once let us down.",
  "Design review turned into a two-hour debate about button radius. Ship it, iterate later.",
  "If you're building a startup, talk to ten users before you write a single line of code. Every single time it saves months.",
  "Finally automated our deploy pipeline end to end. Fridays feel a lot less scary now.",
  "Grateful for a team that pushes back on bad ideas in the room instead of in the group chat afterwards.",
  "New blog post is up: what we learned scaling our infra from 1k to 100k requests per minute.",
  "Sometimes the best feature is the one you decide not to build. Said no to three requests today and it felt great.",
] as const;

const commentBodies = [
  "It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout.",
  "This is such a great take, completely agree.",
  "Love the direction this is heading, keep it up!",
  "Curious how you measured that — got a link to the data?",
  "We tried something similar last quarter, happy to share notes.",
  "Congrats, that's a big milestone!",
  "Saving this for our next planning session.",
];

const replyBodies = [
  "Totally agree with this.",
  "Same experience here honestly.",
  "Good point, hadn't thought of it that way.",
];

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(items: readonly T[], count: number): T[] {
  const pool = [...items];
  const picked: T[] = [];
  while (picked.length < count && pool.length > 0) {
    const index = randomInt(0, pool.length - 1);
    picked.push(pool.splice(index, 1)[0]);
  }
  return picked;
}

function hoursAgo(hours: number) {
  return new Date(Date.now() - hours * 60 * 60 * 1000);
}

function uniquePairs<T>(items: T[]): [T, T][] {
  const pairs: [T, T][] = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      pairs.push([items[i], items[j]]);
    }
  }
  return pairs;
}

async function main() {
  console.log("Clearing previous seed data...");
  await db.delete(user).where(sql`${user.email} like '%' || ${SEED_EMAIL_SUFFIX}`);

  console.log("Inserting seed users...");
  const insertedUsers = await db
    .insert(user)
    .values(
      seedUsers.map((u) => ({
        id: randomUUID(),
        name: `${u.firstName} ${u.lastName}`,
        firstName: u.firstName,
        lastName: u.lastName,
        email: `${u.firstName}.${u.lastName}${SEED_EMAIL_SUFFIX}`.toLowerCase(),
        emailVerified: true,
        image: u.image,
        headline: u.headline,
      }))
    )
    .returning({ id: user.id });

  const userIds = insertedUsers.map((u) => u.id);

  console.log(`Setting seed user passwords to "${SEED_PASSWORD}"...`);
  const passwordHash = await hashPassword(SEED_PASSWORD);
  await db.insert(account).values(
    userIds.map((userId) => ({
      id: randomUUID(),
      userId,
      accountId: userId,
      providerId: "credential",
      password: passwordHash,
    }))
  );

  console.log("Inserting seed posts...");
  const postImages = ["/images/timeline_img.png", "/images/post_img.png"];
  const insertedPosts = await db
    .insert(posts)
    .values(
      postBodies.map((content, i) => ({
        id: randomUUID(),
        authorId: userIds[i % userIds.length],
        content,
        imageUrl: i % 4 === 0 ? postImages[i % postImages.length] : null,
        visibility: i === postBodies.length - 1 ? ("private" as const) : ("public" as const),
        createdAt: hoursAgo(i * 7 + randomInt(0, 4)),
      }))
    )
    .returning({ id: posts.id, authorId: posts.authorId });

  console.log("Inserting likes and comments...");
  const likeRows: { id: string; postId: string; userId: string }[] = [];
  const commentRows: {
    id: string;
    postId: string;
    authorId: string;
    parentId: string | null;
    content: string;
    createdAt: Date;
  }[] = [];
  const commentLikeRows: { id: string; commentId: string; userId: string }[] = [];

  for (const post of insertedPosts) {
    const otherUsers = userIds.filter((id) => id !== post.authorId);

    for (const likerId of pickRandom(otherUsers, randomInt(0, Math.min(6, otherUsers.length)))) {
      likeRows.push({ id: randomUUID(), postId: post.id, userId: likerId });
    }

    const commenters = pickRandom(otherUsers, randomInt(0, 3));
    for (const commenterId of commenters) {
      const topLevelId = randomUUID();
      commentRows.push({
        id: topLevelId,
        postId: post.id,
        authorId: commenterId,
        parentId: null,
        content: pickRandom(commentBodies, 1)[0],
        createdAt: hoursAgo(randomInt(1, 48)),
      });

      if (Math.random() > 0.5) {
        const replierCandidates = otherUsers.filter((id) => id !== commenterId);
        const replierId = pickRandom(replierCandidates, 1)[0] ?? post.authorId;
        const replyId = randomUUID();
        commentRows.push({
          id: replyId,
          postId: post.id,
          authorId: replierId,
          parentId: topLevelId,
          content: pickRandom(replyBodies, 1)[0],
          createdAt: hoursAgo(randomInt(0, 24)),
        });

        for (const likerId of pickRandom(otherUsers, randomInt(0, 2))) {
          commentLikeRows.push({ id: randomUUID(), commentId: replyId, userId: likerId });
        }
      }

      for (const likerId of pickRandom(otherUsers, randomInt(0, 3))) {
        commentLikeRows.push({ id: randomUUID(), commentId: topLevelId, userId: likerId });
      }
    }
  }

  console.log("Inserting demo connections...");
  const shuffledPairs = pickRandom(uniquePairs(userIds), uniquePairs(userIds).length);
  const acceptedPairs = shuffledPairs.slice(0, 6);
  const pendingPairs = shuffledPairs.slice(6, 8);

  const connectionRows = [
    ...acceptedPairs.map(([a, b]) => {
      const [requesterId, recipientId] = Math.random() > 0.5 ? [a, b] : [b, a];
      return {
        id: randomUUID(),
        requesterId,
        recipientId,
        status: "accepted" as const,
        createdAt: hoursAgo(randomInt(24, 240)),
      };
    }),
    ...pendingPairs.map(([a, b]) => {
      const [requesterId, recipientId] = Math.random() > 0.5 ? [a, b] : [b, a];
      return {
        id: randomUUID(),
        requesterId,
        recipientId,
        status: "pending" as const,
        createdAt: hoursAgo(randomInt(1, 72)),
      };
    }),
  ];

  const realUsers = await db
    .select({ id: user.id })
    .from(user)
    .where(sql`${user.email} not like '%' || ${SEED_EMAIL_SUFFIX}`);

  for (const realUser of realUsers) {
    connectionRows.push(
      {
        id: randomUUID(),
        requesterId: realUser.id,
        recipientId: userIds[0],
        status: "accepted" as const,
        createdAt: hoursAgo(100),
      },
      {
        id: randomUUID(),
        requesterId: userIds[1],
        recipientId: realUser.id,
        status: "pending" as const,
        createdAt: hoursAgo(5),
      }
    );
  }

  if (connectionRows.length) {
    await db.insert(connections).values(connectionRows).onConflictDoNothing();
  }

  console.log("Adding seed engagement on real users' untouched posts...");
  const untouchedRealPosts = await db
    .select({ id: posts.id, authorId: posts.authorId })
    .from(posts)
    .where(
      and(
        notInArray(posts.authorId, userIds),
        eq(posts.likeCount, 0),
        eq(posts.commentCount, 0)
      )
    )
    .limit(5);

  for (const post of untouchedRealPosts) {
    for (const likerId of pickRandom(userIds, randomInt(1, 4))) {
      likeRows.push({ id: randomUUID(), postId: post.id, userId: likerId });
    }
    const commenterId = pickRandom(userIds, 1)[0];
    commentRows.push({
      id: randomUUID(),
      postId: post.id,
      authorId: commenterId,
      parentId: null,
      content: pickRandom(commentBodies, 1)[0],
      createdAt: hoursAgo(randomInt(0, 12)),
    });
  }

  if (likeRows.length) await db.insert(postLikes).values(likeRows);
  if (commentRows.length) await db.insert(comments).values(commentRows);
  if (commentLikeRows.length) await db.insert(commentLikes).values(commentLikeRows);

  console.log("Recomputing denormalized counters...");
  const postIds = [...insertedPosts.map((p) => p.id), ...untouchedRealPosts.map((p) => p.id)];
  const commentIds = commentRows.map((c) => c.id);

  await db
    .update(posts)
    .set({
      likeCount: sql`(select count(*) from post_likes where post_likes.post_id = posts.id)`,
      commentCount: sql`(select count(*) from comments where comments.post_id = posts.id)`,
    })
    .where(inArray(posts.id, postIds));

  if (commentIds.length) {
    await db
      .update(comments)
      .set({
        likeCount: sql`(select count(*) from comment_likes where comment_likes.comment_id = comments.id)`,
      })
      .where(inArray(comments.id, commentIds));
  }

  console.log(
    `Seeded ${insertedUsers.length} users (password: "${SEED_PASSWORD}"), ${insertedPosts.length} posts, ${likeRows.length} post likes, ${commentRows.length} comments, ${commentLikeRows.length} comment likes, ${connectionRows.length} connections.`
  );

  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
