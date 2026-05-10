import * as cheerio from "cheerio";
import type { RawReview } from "./google";

export async function scrapeMercadoLibreReviews(url: string): Promise<RawReview[]> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });
    if (!res.ok) return [];
    const html = await res.text();
    const $ = cheerio.load(html);

    const reviews: RawReview[] = [];

    $(".review-element, [class*='review']").each((_, el) => {
      const text =
        $(el).find(".review-element__body, [class*='review-body']").text().trim() ||
        $(el).find("p").text().trim();
      const ratingEl = $(el).find("[class*='rating'], .review-element__rating");
      const ratingText = ratingEl.attr("aria-label") || ratingEl.text();
      const ratingMatch = ratingText.match(/(\d)/);

      if (text && text.length > 10) {
        reviews.push({
          text,
          rating: ratingMatch ? Number(ratingMatch[1]) : null,
          author: $(el).find("[class*='author'], .review-element__author").text().trim() || null,
          reviewDate: null,
        });
      }
    });

    return reviews;
  } catch (e) {
    console.error("MercadoLibre scrape error:", e);
    return [];
  }
}
