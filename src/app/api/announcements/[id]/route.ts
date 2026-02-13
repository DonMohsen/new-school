import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSession, hasRole, Role } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = session.user.role as Role;
  if (!hasRole(role, ["ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.announcement.delete({ where: { id: parseInt(params.id, 10) } });
  return NextResponse.json({ success: true });
}
