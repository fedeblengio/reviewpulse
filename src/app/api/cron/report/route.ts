import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateWeeklyReport } from "@/lib/ai/analyze";

export async function POST() {
  const businesses = await prisma.business.findMany();
  const reports = [];

  for (const business of businesses) {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const reviews = await prisma.review.findMany({
      where: {
        businessId: business.id,
        createdAt: { gte: weekAgo },
      },
      select: {
        text: true,
        rating: true,
        sentimentLabel: true,
        themes: true,
      },
    });

    if (reviews.length === 0) continue;

    try {
      const reportData = await generateWeeklyReport(reviews);
      const report = await prisma.report.create({
        data: {
          summaryJson: reportData as object,
          businessId: business.id,
        },
      });
      reports.push({ businessId: business.id, reportId: report.id });
    } catch (e) {
      console.error(`Report generation failed for ${business.name}:`, e);
    }
  }

  return NextResponse.json({ generated: reports.length, reports });
}
