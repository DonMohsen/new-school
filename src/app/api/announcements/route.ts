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
  const search = searchParams.get("search");
  const limit = searchParams.get("limit");

  const query: Prisma.AnnouncementWhereInput = {};
  if (search) query.title = { contains: search, mode: "insensitive" };

  if (role !== "ADMIN") {
    const roleConditions = {
      TEACHER: { lessons: { some: { teacherId: session.user.id } } },
      STUDENT: { students: { some: { id: session.user.id } } },
      PARENT: { students: { some: { parentId: session.user.id } } },
    };
    query.OR = [
      { classId: null },
      { class: roleConditions[role] || {} },
    ];
  }

  const take = limit ? parseInt(limit, 10) : ITEM_PER_PAGE;
  const skip = limit ? 0 : ITEM_PER_PAGE * (page - 1);

  const [data, count] = await prisma.$transaction([
    prisma.announcement.findMany({
      where: query,
      include: { class: true },
      take,
      skip,
      orderBy: { date: "desc" },
    }),
    prisma.announcement.count({ where: query }),
  ]);

  return NextResponse.json({ data, count });
}
