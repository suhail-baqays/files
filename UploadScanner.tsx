"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import AnalysisRadar from "./AnalysisRadar";
import { analyzeResume, type AnalyzeResult } from "@/lib/api";

// Lottie is only needed for a ~1s upload-success pulse — keep it out of the
// initial bundle entirely and load it in parallel with the file upload.
const LottiePlayer = dynamic(() => import("./LottiePulse"), { ssr: false });

type Stage = "idle" | "uploading" | "scanning" | "revealing" | "done" | "error";

export default function UploadScanner() {
  const [stage, setStage] = useState<Stage>("idle");
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setStage("uploading");
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const dropped = e.dataTransfer.files?.[0];
      if (dropped) handleFile(dropped);
    },
    [handleFile]
  );

  const runAnalysis = useCallback(async () => {
    if (!file || !jobDescription.trim()) return;

    setStage("scanning");
    try {
      const data = await analyzeResume({ file, jobDescription });
      setResult(data);
      // A brief pause keeps the sweep-to-ring handoff (see AnalysisRadar)
      // from feeling instant/cheap even on a fast API response.
      setStage("revealing");
      setTimeout(() => setStage("done"), 1300);
    } catch {
      setStage("error");
    }
  }, [file, jobDescription]);

  return (
    <section id="upload" className="mx-auto max-w-2xl px-6 py-24">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="rounded-2xl border border-dashed border-[color:var(--line)] bg-[color:var(--surface)] p-8 text-center"
      >
        <AnimatePresence mode="wait">
          {stage === "idle" && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <p className="mb-4 text-[color:var(--muted)]">
                Drop your resume PDF here, or
              </p>
              <label className="cursor-pointer rounded-full bg-[color:var(--signal)] px-5 py-2 font-medium text-[color:var(--ink)]">
                Choose file
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                />
              </label>
            </motion.div>
          )}

          {stage === "uploading" && (
            <motion.div
              key="uploading"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4"
            >
              <LottiePlayer />
              <p className="text-sm text-[color:var(--muted)]">{file?.name} received</p>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here…"
                rows={5}
                className="w-full rounded-lg border border-[color:var(--line)] bg-[color:var(--ink)] p-3 text-sm"
              />
              <button
                onClick={runAnalysis}
                disabled={!jobDescription.trim()}
                className="rounded-full bg-[color:var(--verdict)] px-6 py-2 font-medium text-[color:var(--ink)] disabled:opacity-40"
              >
                Analyze match
              </button>
            </motion.div>
          )}

          {(stage === "scanning" || stage === "revealing" || stage === "done") && (
            <motion.div
              key="radar"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center gap-6"
            >
              <AnalysisRadar
                phase={stage === "scanning" ? "scanning" : stage === "revealing" ? "revealing" : "done"}
                score={result?.score ?? 0}
              />
              {stage === "done" && result && (
                <motion.div
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="w-full text-left"
                >
                  <h3 className="mb-2 font-[family-name:var(--font-display)] text-xl">
                    Missing keywords
                  </h3>
                  <div className="flex flex-wrap gap-2 font-[family-name:var(--font-mono)] text-xs">
                    {result.missingKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-full border border-[color:var(--danger)] px-2 py-1 text-[color:var(--danger)]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {stage === "error" && (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <p className="text-[color:var(--danger)]">
                Something went wrong scanning that file. Try again.
              </p>
              <button onClick={() => setStage("idle")} className="mt-3 underline">
                Restart
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
