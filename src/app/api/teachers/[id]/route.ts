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

  const teacher = await prisma.teacher.findUnique({
    where: { id: params.id },
    include: {
      _count: { select: { subjects: true, lessons: true, classes: true } },
    },
  });
  if (!teacher) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(teacher);
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = session.user.role as Role;
  if (!hasRole(role, ["ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { username, name, surname, email, phone, address, img, bloodType, sex, birthday, subjects = [] } = body;

  const user = await prisma.user.update({
    where: { id: params.id },
    data: {
      name: `${name} ${surname}`,
      email,
      username,
      role: "TEACHER",
    },
  });

  const teacher = await prisma.teacher.update({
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
      subjects: {
        set: subjects.map((id: string) => ({ id: parseInt(id, 10) })),
      },
    },
  });

  return NextResponse.json({ user, teacher });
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

  await prisma.teacher.delete({ where: { id: params.id } });
  await prisma.user.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
