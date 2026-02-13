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
  const supervisorId = searchParams.get("supervisorId");
  const search = searchParams.get("search");

  const query: Prisma.ClassWhereInput = {};
  if (supervisorId) query.supervisorId = supervisorId;
  if (search) query.name = { contains: search, mode: "insensitive" };

  const [data, count] = await prisma.$transaction([
    prisma.class.findMany({
      where: query,
      include: { supervisor: true },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (page - 1),
    }),
    prisma.class.count({ where: query }),
  ]);

  return NextResponse.json({ data, count });
}

export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = session.user.role as Role;
  if (!hasRole(role, ["ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const classItem = await prisma.class.create({ data: body });
  return NextResponse.json(classItem);
}
