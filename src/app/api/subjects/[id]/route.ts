import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSession, hasRole, Role } from "@/lib/api-auth";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = session.user.role as Role;
  if (!hasRole(role, ["ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { name, teachers = [] } = body;

  const subject = await prisma.subject.update({
    where: { id: parseInt(params.id, 10) },
    data: {
      name,
      teachers: {
        set: teachers.map((id: string) => ({ id })),
      },
    },
  });

  return NextResponse.json(subject);
}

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

  await prisma.subject.delete({ where: { id: parseInt(params.id, 10) } });
  return NextResponse.json({ success: true });
}
