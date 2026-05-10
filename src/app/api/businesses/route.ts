import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const businesses = await prisma.business.findMany({
    where: { userId: Number(session.user.id) },
    include: {
      sources: true,
      _count: { select: { reviews: true, reports: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(businesses);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, category } = await request.json();
  if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });

  const business = await prisma.business.create({
    data: { name, category, userId: Number(session.user.id) },
  });
  return NextResponse.json(business, { status: 201 });
}
