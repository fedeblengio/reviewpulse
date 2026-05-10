import * as cheerio from "cheerio";

export type RawReview = {
  text: string;
  rating: number | null;
  author: string | null;
  reviewDate: Date | null;
};

export async function scrapeGoogleReviews(url: string): Promise<RawReview[]> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });
    if (!res.ok) return [];
    const html = await res.text();
    const $ = cheerio.load(html);

    const reviews: RawReview[] = [];

    // Google Maps embeds review data in script tags as JSON
    $("script").each((_, el) => {
      const content = $(el).html() || "";
      // Look for review-like patterns in the page data
      const reviewMatches = content.match(
        /\["([^"]{20,500})"\s*,\s*(\d)\s*,/g
      );
      if (reviewMatches) {
        for (const match of reviewMatches.slice(0, 50)) {
          const textMatch = match.match(/\["([^"]+)"/);
          const ratingMatch = match.match(/,\s*(\d)\s*,/);
          if (textMatch && ratingMatch) {
            reviews.push({
              text: textMatch[1],
              rating: Number(ratingMatch[1]),
              author: null,
              reviewDate: null,
            });
          }
        }
      }
    });

    return reviews;
  } catch (e) {
    console.error("Google scrape error:", e);
    return [];
  }
}
