export interface AnalyzeResult {
  score: number;
  strengths: string[];
  gaps: string[];
  missingKeywords: string[];
  atsWarnings: string[];
  language: "en" | "ar";
}

export async function analyzeResume({
  file,
  jobDescription,
}: {
  file: File;
  jobDescription: string;
}): Promise<AnalyzeResult> {
  const formData = new FormData();
  formData.append("resume", file);
  formData.append("jobDescription", jobDescription);

  const res = await fetch("/api/analyze", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Analyze request failed: ${res.status}`);
  }

  return res.json();
}
