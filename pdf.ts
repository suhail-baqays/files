import pdf from "pdf-parse";

/**
 * extractTextFromPdf
 * --------------------
 * Thin wrapper around pdf-parse. Language detection is a cheap heuristic
 * (ratio of Arabic-range codepoints) rather than a full language-id model —
 * good enough to pick which LLM prompt template to use in lib/llm.ts.
 */
export async function extractTextFromPdf(
  buffer: Buffer
): Promise<{ text: string; language: "en" | "ar" }> {
  const { text } = await pdf(buffer);

  const arabicChars = text.match(/[\u0600-\u06FF]/g)?.length ?? 0;
  const language: "en" | "ar" = arabicChars / Math.max(text.length, 1) > 0.15 ? "ar" : "en";

  return { text: text.trim(), language };
}
