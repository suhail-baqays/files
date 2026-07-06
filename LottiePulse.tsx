"use client";

/**
 * Isolated in its own file so `next/dynamic(() => import("./LottiePulse"))`
 * in UploadScanner.tsx pulls the Lottie player into a dedicated chunk,
 * requested only when a file is actually dropped — never on initial load.
 */
import Lottie from "lottie-react";
import pulseAnimation from "@/public/lottie/scan-pulse.json";

export default function LottiePulse() {
  return (
    <Lottie
      animationData={pulseAnimation}
      loop={false}
      style={{ width: 96, height: 96 }}
      aria-hidden="true"
    />
  );
}
