import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const reports = await prisma.report.findMany({
    where: { business: { userId: Number(session.user.id) } },
    include: { business: { select: { name: true } } },
    orderBy: { generatedAt: "desc" },
  });
  return NextResponse.json(reports);
}
