import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { requireSession, hasRole, Role } from "@/lib/api-auth";
import { Prisma } from "@prisma/client";

export async function GET(req: Request) {
  const session = await requireSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const role = session.user.role as Role;
  if (!hasRole(role, ["ADMIN", "TEACHER"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1", 10);
  const teacherId = searchParams.get("teacherId");
  const search = searchParams.get("search");

  const query: Prisma.StudentWhereInput = {};
  if (teacherId) {
    query.class = {
      lessons: { some: { teacherId } },
    };
  }
  if (search) {
    query.name = { contains: search, mode: "insensitive" };
  }

  const [data, count] = await prisma.$transaction([
    prisma.student.findMany({
      where: query,
      include: { class: true },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (page - 1),
    }),
    prisma.student.count({ where: query }),
  ]);

  return NextResponse.json({ data, count });
}

export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const role = session.user.role as Role;
  if (!hasRole(role, ["ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { username, name, surname, email, phone, address, img, bloodType, sex, birthday, gradeId, classId, parentId } = body;

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  });
  if (existing) {
    return NextResponse.json({ error: "User exists" }, { status: 400 });
  }

  const classItem = await prisma.class.findUnique({
    where: { id: classId },
    include: { _count: { select: { students: true } } },
  });

  if (classItem && classItem.capacity === classItem._count.students) {
    return NextResponse.json({ error: "Class is full" }, { status: 400 });
  }

  const user = await prisma.user.create({
    data: {
      name: `${name} ${surname}`,
      email,
      username,
      role: "STUDENT",
    },
  });

  const student = await prisma.student.create({
    data: {
      id: user.id,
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
