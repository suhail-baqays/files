import { NextRequest, NextResponse } from "next/server";
import { extractTextFromPdf } from "@/lib/pdf"; // pdf-parse or unpdf, bidi-aware
import { scoreResumeAgainstJob } from "@/lib/llm"; // OpenAI GPT-4o call w/ JSON mode

// Node runtime (not Edge): PDF parsing libraries rely on Node APIs/buffers
// that aren't available in the Edge runtime.
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("resume") as File | null;
  const jobDescription = formData.get("jobDescription") as string | null;

  if (!file || !jobDescription?.trim()) {
    return NextResponse.json(
      { error: "Both a resume PDF and a job description are required." },
      { status: 400 }
    );
  }

  if (file.type !== "application/pdf") {
    return NextResponse.json({ error: "Resume must be a PDF." }, { status: 415 });
  }

  const arrayBuffer = await file.arrayBuffer();

  // Detects Arabic vs Latin script during extraction so the LLM prompt can
  // switch templates rather than force-fitting RTL text into an LTR prompt.
  const { text, language } = await extractTextFromPdf(Buffer.from(arrayBuffer));

  try {
    const result = await scoreResumeAgainstJob({
      resumeText: text,
      jobDescription,
      language,
    });

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" }, // resumes are never cached
    });
  } catch (err) {
    console.error("[analyze] LLM scoring failed", err);
    return NextResponse.json(
      { error: "Analysis failed. Please try again." },
      { status: 502 }
    );
  }
}
