import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/session";
import {
  assertPostVisibleTo,
  createComment,
  getComment,
} from "@/lib/data/posts";
import { createCommentSchema } from "@/lib/validations";

type Params = { params: Promise<{ commentId: string }> };

export async function POST(request: Request, { params }: Params) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { commentId } = await params;
  const parent = await getComment(commentId);
  if (!parent) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const post = await assertPostVisibleTo(parent.postId, session.user.id);
  if (!post) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createCommentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const reply = await createComment({
    postId: parent.postId,
    authorId: session.user.id,
    content: parsed.data.content,
    parentId: commentId,
  });

  return NextResponse.json(
    {
      ...reply,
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
