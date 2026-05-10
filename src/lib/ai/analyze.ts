import OpenAI from "openai";

function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export async function analyzeSentiment(
  reviews: { id: number; text: string }[]
) {
  if (reviews.length === 0) return [];

  const response = await getOpenAI().chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `Analyze each review's sentiment. Return a JSON object with a "results" array. Each element has:
- id: the review id
- score: sentiment score from -1 (very negative) to 1 (very positive)
- label: "positive" | "neutral" | "negative"
- themes: array of max 3 key themes mentioned (in Spanish if the review is in Spanish)`,
      },
      {
        role: "user",
        content: JSON.stringify(
          reviews.map((r) => ({ id: r.id, text: r.text }))
        ),
      },
    ],
    response_format: { type: "json_object" },
    max_tokens: 2000,
  });

  const parsed = JSON.parse(response.choices[0].message.content!);
  return parsed.results || [];
}

export type ReportData = {
  overallSentiment: number;
  summary: string;
  topComplaints: { theme: string; count: number; examples: string[] }[];
  topPraise: { theme: string; count: number; examples: string[] }[];
  recommendations: string[];
  stats: {
    total: number;
    positive: number;
    neutral: number;
    negative: number;
    avgRating: number | null;
  };
};

export async function generateWeeklyReport(
  reviews: {
    text: string;
    rating: number | null;
    sentimentLabel: string | null;
    themes: string[];
  }[]
): Promise<ReportData> {
  const response = await getOpenAI().chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `Generate a weekly review analysis report in Spanish. Return JSON with:
- overallSentiment: number (-1 to 1)
- summary: 2-3 sentence executive summary
- topComplaints: array of { theme, count, examples: string[] } (top 5)
- topPraise: array of { theme, count, examples: string[] } (top 5)
- recommendations: array of 3-5 actionable suggestions in Spanish
- stats: { total, positive, neutral, negative, avgRating }`,
      },
      { role: "user", content: JSON.stringify(reviews) },
    ],
    response_format: { type: "json_object" },
    max_tokens: 2000,
  });

  return JSON.parse(response.choices[0].message.content!);
}
