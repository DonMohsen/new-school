import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSession, Role } from "@/lib/api-auth";

export async function GET(req: Request) {
  const session = await requireSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const table = searchParams.get("table");
  const role = session.user.role as Role;

  if (!table) {
    return NextResponse.json({ error: "Missing table" }, { status: 400 });
  }

  switch (table) {
    case "subject": {
      const teachers = await prisma.teacher.findMany({
        select: { id: true, name: true, surname: true },
      });
      return NextResponse.json({ teachers });
    }
    case "class": {
      const grades = await prisma.grade.findMany({
        select: { id: true, level: true },
      });
      const teachers = await prisma.teacher.findMany({
        select: { id: true, name: true, surname: true },
      });
      return NextResponse.json({ grades, teachers });
    }
    case "teacher": {
      const subjects = await prisma.subject.findMany({
        select: { id: true, name: true },
      });
      return NextResponse.json({ subjects });
    }
    case "student": {
      const grades = await prisma.grade.findMany({
        select: { id: true, level: true },
      });
      const classes = await prisma.class.findMany({
        include: { _count: { select: { students: true } } },
      });
      return NextResponse.json({ grades, classes });
    }
    case "exam": {
      const lessons = await prisma.lesson.findMany({
        where: role === "TEACHER" ? { teacherId: session.user.id } : {},
        select: { id: true, name: true },
      });
      return NextResponse.json({ lessons });
    }
    default:
      return NextResponse.json({ error: "Unsupported table" }, { status: 400 });
  }
}
