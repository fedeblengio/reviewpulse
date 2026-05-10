import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const alerts = await prisma.alert.findMany({
    where: { review: { business: { userId: Number(session.user.id) } } },
    include: {
      review: {
        select: { text: true, rating: true, platform: true, author: true, business: { select: { name: true } } },
      },
    },
    orderBy: { sentAt: "desc" },
    take: 50,
  });
  return NextResponse.json(alerts);
}
