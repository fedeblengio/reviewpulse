import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const businessId = searchParams.get("businessId");
  const sentiment = searchParams.get("sentiment");

  const reviews = await prisma.review.findMany({
    where: {
      business: { userId: Number(session.user.id) },
      ...(businessId ? { businessId: Number(businessId) } : {}),
      ...(sentiment ? { sentimentLabel: sentiment } : {}),
    },
    include: { business: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json(reviews);
}
