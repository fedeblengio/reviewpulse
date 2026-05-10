import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { scrapeReviews } from "@/lib/scrapers";
import { analyzeSentiment } from "@/lib/ai/analyze";

export async function POST() {
  const sources = await prisma.reviewSource.findMany({
    include: { business: true },
  });

  let totalNew = 0;

  for (const source of sources) {
    const rawReviews = await scrapeReviews(source.url, source.platform);

    for (const raw of rawReviews) {
      // Deduplicate by text + business
      const exists = await prisma.review.findFirst({
        where: {
          businessId: source.businessId,
          text: raw.text,
        },
      });
      if (exists) continue;

      await prisma.review.create({
        data: {
          text: raw.text,
          rating: raw.rating,
          author: raw.author,
          platform: source.platform,
          reviewDate: raw.reviewDate,
          businessId: source.businessId,
          sourceUrl: source.url,
        },
      });
      totalNew++;
    }

    await prisma.reviewSource.update({
      where: { id: source.id },
      data: { lastScraped: new Date() },
    });
  }

  // Analyze sentiment for unanalyzed reviews
  const unanalyzed = await prisma.review.findMany({
    where: { sentimentScore: null },
    select: { id: true, text: true },
    take: 50,
  });

  if (unanalyzed.length > 0) {
    try {
      const results = await analyzeSentiment(unanalyzed);
      for (const r of results) {
        await prisma.review.update({
          where: { id: r.id },
          data: {
            sentimentScore: r.score,
            sentimentLabel: r.label,
            themes: r.themes,
          },
        });

        // Alert on negative reviews
        if (r.label === "negative") {
          await prisma.alert.create({
            data: { type: "negative_review", reviewId: r.id },
          });
        }
      }
    } catch (e) {
      console.error("Sentiment analysis failed:", e);
    }
  }

  return NextResponse.json({
    scraped: totalNew,
    analyzed: unanalyzed.length,
  });
}
