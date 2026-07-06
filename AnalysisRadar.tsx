"use client";

/**
 * AnalysisRadar
 * --------------
 * The signature moment: while the backend is parsing the PDF + calling the
 * LLM, this renders a radar sweep (GSAP, imperative & precise for the
 * continuous rotation + ping timing) that resolves into a score ring
 * (Framer Motion, declarative & great for the "animate to a discrete new
 * value" score reveal). Two libraries doing what each is best at, driven
 * off a single `phase` prop so they never fight over the same element.
 *
 * Sequence: "scanning" (indeterminate sweep) -> "revealing" (sweep decays,
 * ring fills to score) -> "done" (ring settles, score number counts up).
 */

import { useEffect, useRef } from "react";
import { motion, useAnimation, useMotionValue, useTransform, animate } from "framer-motion";
import gsap from "@/lib/gsapConfig";

type Phase = "scanning" | "revealing" | "done";

interface AnalysisRadarProps {
  phase: Phase;
  score: number; // 0-100, only meaningful once phase !== "scanning"
}

const RADIUS = 90;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function AnalysisRadar({ phase, score }: AnalysisRadarProps) {
  const sweepRef = useRef<SVGGElement>(null);
  const pingRef = useRef<SVGCircleElement>(null);
  const sweepTween = useRef<gsap.core.Timeline | null>(null);

  const ringControls = useAnimation();
  const scoreMotionValue = useMotionValue(0);
  const roundedScore = useTransform(scoreMotionValue, (v) => Math.round(v));

  // --- GSAP: continuous radar sweep, only alive during "scanning" -------
  useEffect(() => {
    if (phase !== "scanning" || !sweepRef.current) return;

    const tl = gsap.timeline({ repeat: -1 });
    tl.to(sweepRef.current, {
      rotate: 360,
      duration: 2.4,
      ease: "none",
      transformOrigin: "50% 50%",
    });

    // A soft "ping" that pulses outward on every second sweep, like a hit
    // being detected — reinforces the idea that data points are being read.
    if (pingRef.current) {
      tl.fromTo(
        pingRef.current,
        { attr: { r: 0 }, opacity: 0.6 },
        { attr: { r: RADIUS }, opacity: 0, duration: 1.2, ease: "power2.out" },
        0.6
      );
    }

    sweepTween.current = tl;
    return () => {
      tl.kill();
      sweepTween.current = null;
    };
  }, [phase]);

  // --- Framer: hand off from sweep to a settled score ring ---------------
  useEffect(() => {
    if (phase === "scanning") return;

    // Decay the GSAP sweep's speed rather than hard-cutting it, so the two
    // animation systems visually hand off instead of jump-cutting.
    if (sweepTween.current) {
      gsap.to(sweepTween.current, { timeScale: 0, duration: 0.6, ease: "power1.out" });
    }

    const fillFraction = Math.min(Math.max(score, 0), 100) / 100;

    ringControls.start({
      strokeDashoffset: CIRCUMFERENCE * (1 - fillFraction),
      transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] },
    });

    const controls = animate(scoreMotionValue, score, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
    });

    return () => controls.stop();
  }, [phase, score, ringControls, scoreMotionValue]);

  return (
    <div className="relative flex h-[220px] w-[220px] items-center justify-center">
      <svg width="220" height="220" viewBox="0 0 220 220" className="absolute">
        {/* Base track */}
        <circle
          cx="110"
          cy="110"
          r={RADIUS}
          fill="none"
          stroke="var(--line)"
          strokeWidth="2"
        />

        {/* Ping ripple, GSAP-driven, only meaningful while scanning */}
        <circle
          ref={pingRef}
          cx="110"
          cy="110"
          r="0"
          fill="none"
          stroke="var(--signal)"
          strokeWidth="1.5"
        />

        {/* Rotating sweep wedge, GSAP-driven */}
        <g ref={sweepRef} style={{ transformOrigin: "110px 110px" }}>
          <path
            d="M110 110 L110 20 A90 90 0 0 1 178 60 Z"
            fill="url(#sweepGradient)"
            opacity={phase === "scanning" ? 0.5 : 0}
          />
        </g>

        {/* Score ring, Framer-driven */}
        <motion.circle
          cx="110"
          cy="110"
          r={RADIUS}
          fill="none"
          stroke="var(--verdict)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          initial={{ strokeDashoffset: CIRCUMFERENCE }}
          animate={ringControls}
          transform="rotate(-90 110 110)"
        />

        <defs>
          <linearGradient id="sweepGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--signal)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--signal)" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative z-10 flex flex-col items-center">
        {phase === "scanning" ? (
          <span className="font-[family-name:var(--font-mono)] text-sm uppercase tracking-widest text-[color:var(--signal)]">
            Scanning
          </span>
        ) : (
          <>
            <motion.span className="font-[family-name:var(--font-display)] text-5xl text-[color:var(--verdict)]">
              {roundedScore}
            </motion.span>
            <span className="text-xs uppercase tracking-widest text-[color:var(--muted)]">
              Match score
            </span>
          </>
        )}
      </div>
    </div>
  );
}
