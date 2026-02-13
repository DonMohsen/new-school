import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { requireSession, hasRole, Role } from "@/lib/api-auth";
import { Prisma } from "@prisma/client";

export async function GET(req: Request) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = session.user.role as Role;
  if (!hasRole(role, ["ADMIN", "TEACHER", "STUDENT", "PARENT"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1", 10);
  const classId = searchParams.get("classId");
  const teacherId = searchParams.get("teacherId");
  const search = searchParams.get("search");

  const query: Prisma.ExamWhereInput = {};
  query.lesson = {};

  if (classId) query.lesson.classId = parseInt(classId, 10);
  if (teacherId) query.lesson.teacherId = teacherId;
  if (search) {
    query.lesson.subject = { name: { contains: search, mode: "insensitive" } };
  }

  switch (role) {
    case "TEACHER":
      query.lesson.teacherId = session.user.id;
      break;
    case "STUDENT":
      query.lesson.class = { students: { some: { id: session.user.id } } };
      break;
    case "PARENT":
      query.lesson.class = {
        students: { some: { parentId: session.user.id } },
      };
      break;
    default:
      break;
  }

  const [data, count] = await prisma.$transaction([
    prisma.exam.findMany({
      where: query,
      include: {
        lesson: {
          select: {
            subject: { select: { name: true } },
            teacher: { select: { name: true, surname: true } },
            class: { select: { name: true } },
          },
        },
      },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (page - 1),
    }),
    prisma.exam.count({ where: query }),
  ]);

  return NextResponse.json({ data, count });
}

export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = session.user.role as Role;
  if (!hasRole(role, ["ADMIN", "TEACHER"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const exam = await prisma.exam.create({
    data: {
      title: body.title,
      startTime: new Date(body.startTime),
      endTime: new Date(body.endTime),
      lessonId: body.lessonId,
    },
  });

  return NextResponse.json(exam);
}
