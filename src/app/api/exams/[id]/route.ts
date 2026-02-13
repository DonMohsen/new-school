import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSession, hasRole, Role } from "@/lib/api-auth";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = session.user.role as Role;
  if (!hasRole(role, ["ADMIN", "TEACHER"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const exam = await prisma.exam.update({
    where: { id: parseInt(params.id, 10) },
    data: {
      title: body.title,
      startTime: new Date(body.startTime),
      endTime: new Date(body.endTime),
      lessonId: body.lessonId,
    },
  });

  return NextResponse.json(exam);
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = session.user.role as Role;
  if (!hasRole(role, ["ADMIN", "TEACHER"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.exam.delete({ where: { id: parseInt(params.id, 10) } });
  return NextResponse.json({ success: true });
}
