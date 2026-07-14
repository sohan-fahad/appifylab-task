import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/session";
import { searchUsers } from "@/lib/data/users";
import { userSearchSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = userSearchSchema.safeParse({ q: searchParams.get("q") ?? "" });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const items = await searchUsers({ viewerId: session.user.id, query: parsed.data.q });
  return NextResponse.json({ items });
}
