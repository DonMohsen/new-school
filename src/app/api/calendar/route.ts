import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSession } from "@/lib/api-auth";

export async function GET(req: Request) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type"); // teacherId | classId
  const id = searchParams.get("id");
  if (!type || !id) {
    return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
  }

  if (type !== "classId" && type !== "teacherId") {
    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  }

  const where =
    type === "classId"
      ? { classId: parseInt(id, 10) }
      : { teacherId: id };

  const data = await prisma.lesson.findMany({ where });

  return NextResponse.json({ data });
}
