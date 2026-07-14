import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/session";
import {
  assertPostVisibleTo,
  createComment,
  listCommentsForPost,
} from "@/lib/data/posts";
import { createCommentSchema } from "@/lib/validations";

type Params = { params: Promise<{ postId: string }> };

export async function GET(_request: Request, { params }: Params) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { postId } = await params;
  const post = await assertPostVisibleTo(postId, session.user.id);
  if (!post) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const items = await listCommentsForPost(postId, session.user.id);
  return NextResponse.json({ items });
}

export async function POST(request: Request, { params }: Params) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { postId } = await params;
  const post = await assertPostVisibleTo(postId, session.user.id);
  if (!post) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createCommentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const comment = await createComment({
    postId,
    authorId: session.user.id,
    content: parsed.data.content,
  });

  return NextResponse.json(
    {
      ...comment,
      likeCount: 0,
      isLiked: false,
      author: {
        id: session.user.id,
        name: session.user.name,
        firstName: (session.user as { firstName?: string }).firstName,
        lastName: (session.user as { lastName?: string }).lastName,
        image: session.user.image,
      },
    },
    { status: 201 }
  );
}
