import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/session";
import { respondToConnectionRequest } from "@/lib/data/connections";

type Params = { params: Promise<{ connectionId: string }> };

const respondSchema = z.object({ action: z.enum(["accept", "decline"]) });

export async function PATCH(request: Request, { params }: Params) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = respondSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const { connectionId } = await params;
  const updated = await respondToConnectionRequest({
    connectionId,
    recipientId: session.user.id,
    action: parsed.data.action,
  });

  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ connection: updated });
}
