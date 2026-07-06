"use client";

/**
 * MotionProvider
 * ---------------
 * - LazyMotion + domAnimation loads Framer Motion's ~15kb animation core
 *   instead of the ~35kb full bundle (we don't need drag/pan/layout
 *   projection gestures globally — AnalysisRadar imports layout features
 *   locally where it needs them).
 * - MotionConfig centralizes `reducedMotion="user"` so every `motion.*`
 *   component in the tree automatically collapses transforms/opacity-only
 *   for users with prefers-reduced-motion, with zero per-component checks.
 * - `dir` is threaded through so mirrored slide-in directions (e.g. cards
 *   sliding from the reading-start edge) work correctly in Arabic (RTL).
 */

import { LazyMotion, domAnimation, MotionConfig } from "framer-motion";
import { createContext, useContext } from "react";

const DirectionContext = createContext<"ltr" | "rtl">("ltr");
export const useDirection = () => useContext(DirectionContext);

export default function MotionProvider({
  children,
  direction = "ltr",
}: {
  children: React.ReactNode;
  direction?: "ltr" | "rtl";
}) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 260, damping: 28 }}>
        <DirectionContext.Provider value={direction}>
          {children}
        </DirectionContext.Provider>
      </MotionConfig>
    </LazyMotion>
  );
}
