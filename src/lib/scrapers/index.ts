import { scrapeGoogleReviews } from "./google";
import { scrapeMercadoLibreReviews } from "./mercadolibre";
import type { RawReview } from "./google";
import type { Platform } from "@prisma/client";

export type { RawReview };

const scrapers: Record<string, (url: string) => Promise<RawReview[]>> = {
  google: scrapeGoogleReviews,
  mercadolibre: scrapeMercadoLibreReviews,
  // tripadvisor and facebook can be added later
};

export async function scrapeReviews(
  url: string,
  platform: Platform
): Promise<RawReview[]> {
  const scraper = scrapers[platform];
  if (!scraper) {
    console.warn(`No scraper for platform: ${platform}`);
    return [];
  }
  return scraper(url);
}
