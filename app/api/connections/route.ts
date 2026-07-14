import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/session";
import { listIncomingRequests, sendConnectionRequest } from "@/lib/data/connections";

const sendRequestSchema = z.object({ recipientId: z.string().min(1) });

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await listIncomingRequests({ viewerId: session.user.id });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = sendRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const connection = await sendConnectionRequest({
    requesterId: session.user.id,
    recipientId: parsed.data.recipientId,
  });

  return NextResponse.json({ connection }, { status: 201 });
}
