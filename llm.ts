import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface ScoreInput {
  resumeText: string;
  jobDescription: string;
  language: "en" | "ar";
}

interface ScoreOutput {
  score: number;
  strengths: string[];
  gaps: string[];
  missingKeywords: string[];
  atsWarnings: string[];
  language: "en" | "ar";
}

const SYSTEM_PROMPT = `You are an ATS and hiring-manager simulator. Compare the resume text
against the job description and return ONLY a JSON object with this exact shape:
{
  "score": number (0-100),
  "strengths": string[] (3-5 items),
  "gaps": string[] (3-5 items),
  "missingKeywords": string[] (5-10 items, exact terms from the job description absent from the resume),
  "atsWarnings": string[] (formatting/parsing issues that could hurt ATS parsing, empty array if none)
}
No prose, no markdown fences, JSON only.`;

export async function scoreResumeAgainstJob({
  resumeText,
  jobDescription,
  language,
}: ScoreInput): Promise<ScoreOutput> {
  const completion = await client.chat.completions.create({
    model: "gpt-4o",
    response_format: { type: "json_object" },
    temperature: 0.2,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Resume language: ${language}\n\nRESUME:\n${resumeText}\n\nJOB DESCRIPTION:\n${jobDescription}`,
      },
    ],
  });

  const raw = completion.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(raw);

  return {
    score: Math.max(0, Math.min(100, Number(parsed.score) || 0)),
    strengths: parsed.strengths ?? [],
    gaps: parsed.gaps ?? [],
    missingKeywords: parsed.missingKeywords ?? [],
    atsWarnings: parsed.atsWarnings ?? [],
    language,
  };
}
