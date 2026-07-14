import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/session";
import {
  assertPostVisibleTo,
  likePost,
  listPostLikers,
  unlikePost,
} from "@/lib/data/posts";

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

  const likers = await listPostLikers(postId);
  return NextResponse.json({ items: likers });
}

export async function POST(_request: Request, { params }: Params) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { postId } = await params;
  const post = await assertPostVisibleTo(postId, session.user.id);
  if (!post) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await likePost(postId, session.user.id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: Params) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { postId } = await params;
  const post = await assertPostVisibleTo(postId, session.user.id);
  if (!post) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await unlikePost(postId, session.user.id);
  return NextResponse.json({ ok: true });
}
