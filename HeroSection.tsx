"use client";

import { useLayoutEffect, useRef } from "react";
import gsap, { SplitText } from "@/lib/gsapConfig";
import HeroCanvas from "./HeroCanvas";

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (!headlineRef.current) return;

      const split = new SplitText(headlineRef.current, { type: "chars,lines" });

      gsap
        .timeline({ defaults: { ease: "power4.out" } })
        .set(headlineRef.current, { opacity: 1 }) // avoid FOUC of un-split text
        .from(split.chars, {
          yPercent: 120,
          rotateZ: 4,
          opacity: 0,
          duration: 0.9,
          stagger: 0.015,
        })
        .from(
          ".hero-sub, .hero-cta",
          { y: 16, opacity: 0, duration: 0.6, stagger: 0.08 },
          "-=0.4"
        );

      return () => split.revert();
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[92vh] flex-col items-center justify-center overflow-hidden px-6 text-center"
    >
      <HeroCanvas />

      <h1
        ref={headlineRef}
        style={{ opacity: 0 }}
        className="max-w-3xl font-[family-name:var(--font-display)] text-5xl leading-[1.05] md:text-7xl"
      >
        Know your resume&rsquo;s real score, before you hit apply.
      </h1>

      <p className="hero-sub mt-6 max-w-xl text-lg text-[color:var(--muted)]">
        Upload a resume, paste the job description, get a 0–100 verdict with
        the exact keywords standing between you and the interview.
      </p>

      <div className="hero-cta mt-8 flex gap-4">
        <a
          href="#upload"
          className="rounded-full bg-[color:var(--verdict)] px-6 py-3 font-medium text-[color:var(--ink)] transition-transform hover:scale-[1.03]"
        >
          Scan my resume
        </a>
        <a
          href="#how-it-works"
          className="rounded-full border border-[color:var(--line)] px-6 py-3 font-medium text-[color:var(--foreground)] transition-colors hover:border-[color:var(--signal)]"
        >
          How it works
        </a>
      </div>
    </section>
  );
}
