import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/session";
import {
  assertPostVisibleTo,
  getComment,
  likeComment,
  listCommentLikers,
  unlikeComment,
} from "@/lib/data/posts";

type Params = { params: Promise<{ commentId: string }> };

async function assertCommentVisible(commentId: string, viewerId: string) {
  const comment = await getComment(commentId);
  if (!comment) return null;
  const post = await assertPostVisibleTo(comment.postId, viewerId);
  if (!post) return null;
  return comment;
}

export async function GET(_request: Request, { params }: Params) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { commentId } = await params;
  const comment = await assertCommentVisible(commentId, session.user.id);
  if (!comment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const likers = await listCommentLikers(commentId);
  return NextResponse.json({ items: likers });
}

export async function POST(_request: Request, { params }: Params) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { commentId } = await params;
  const comment = await assertCommentVisible(commentId, session.user.id);
  if (!comment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await likeComment(commentId, session.user.id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: Params) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { commentId } = await params;
  const comment = await assertCommentVisible(commentId, session.user.id);
  if (!comment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await unlikeComment(commentId, session.user.id);
  return NextResponse.json({ ok: true });
}
