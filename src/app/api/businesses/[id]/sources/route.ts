import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Platform } from "@prisma/client";

const PLATFORM_PATTERNS: Record<string, RegExp> = {
  google: /google\.com\/maps|maps\.app\.goo\.gl/i,
  mercadolibre: /mercadolibre\.|mercadoshops\./i,
  tripadvisor: /tripadvisor\./i,
  facebook: /facebook\.com|fb\.com/i,
};

function detectPlatform(url: string): Platform | null {
  for (const [platform, regex] of Object.entries(PLATFORM_PATTERNS)) {
    if (regex.test(url)) return platform as Platform;
  }
  return null;
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const business = await prisma.business.findFirst({
    where: { id: Number(id), userId: Number(session.user.id) },
  });
  if (!business) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { url, platform: manualPlatform } = await request.json();
  if (!url) return NextResponse.json({ error: "URL required" }, { status: 400 });

  const platform = manualPlatform || detectPlatform(url);
  if (!platform) return NextResponse.json({ error: "Could not detect platform. Provide platform manually." }, { status: 400 });

  const source = await prisma.reviewSource.create({
    data: { url, platform, businessId: Number(id) },
  });
  return NextResponse.json(source, { status: 201 });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const { sourceId } = await request.json();
  await prisma.reviewSource.delete({
    where: { id: sourceId, business: { id: Number(id), userId: Number(session.user.id) } },
  });
  return NextResponse.json({ ok: true });
}
