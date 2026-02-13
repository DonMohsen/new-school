import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSession, hasRole, Role } from "@/lib/api-auth";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = session.user.role as Role;
  if (!hasRole(role, ["ADMIN", "TEACHER"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const student = await prisma.student.findUnique({
    where: { id: params.id },
    include: {
      class: { include: { _count: { select: { lessons: true } } } },
    },
  });
  if (!student) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(student);
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = session.user.role as Role;
  if (!hasRole(role, ["ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { username, name, surname, email, phone, address, img, bloodType, sex, birthday, gradeId, classId, parentId } = body;

  const user = await prisma.user.update({
    where: { id: params.id },
    data: {
      name: `${name} ${surname}`,
      email,
      username,
      role: "STUDENT",
    },
  });

  const student = await prisma.student.update({
    where: { id: params.id },
    data: {
      username,
      name,
      surname,
      email,
      phone,
      address,
      img,
      bloodType,
      sex,
      birthday: new Date(birthday),
      gradeId,
      classId,
      parentId,
    },
  });

  return NextResponse.json({ user, student });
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

  await prisma.student.delete({ where: { id: params.id } });
  await prisma.user.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
