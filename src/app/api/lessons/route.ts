import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { requireSession, hasRole, Role } from "@/lib/api-auth";
import { Prisma } from "@prisma/client";

export async function GET(req: Request) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = session.user.role as Role;
  if (!hasRole(role, ["ADMIN", "TEACHER"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1", 10);
  const classId = searchParams.get("classId");
  const teacherId = searchParams.get("teacherId");
  const search = searchParams.get("search");

  const query: Prisma.LessonWhereInput = {};
  if (classId) query.classId = parseInt(classId, 10);
  if (teacherId) query.teacherId = teacherId;
  if (search) {
    query.OR = [
      { subject: { name: { contains: search, mode: "insensitive" } } },
      { teacher: { name: { contains: search, mode: "insensitive" } } },
    ];
  }

  const [data, count] = await prisma.$transaction([
    prisma.lesson.findMany({
      where: query,
      include: {
        subject: { select: { name: true } },
        class: { select: { name: true } },
        teacher: { select: { name: true, surname: true } },
      },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (page - 1),
    }),
    prisma.lesson.count({ where: query }),
  ]);

  return NextResponse.json({ data, count });
}
