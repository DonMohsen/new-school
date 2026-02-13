import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSession, Role } from "@/lib/api-auth";

export async function GET() {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = session.user.role as Role;

  if (role !== "STUDENT") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const classItem = await prisma.class.findFirst({
    where: { students: { some: { id: session.user.id } } },
  });

  return NextResponse.json({ data: classItem });
}
