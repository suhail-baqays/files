"use client";

import { useEffect, useRef, useState } from "react";

/**
 * useInViewport
 * ---------------
 * Returns [ref, isInView]. Any component driving a WebGL render loop,
 * Lottie player, or ScrollTrigger-pinned timeline should gate its work on
 * `isInView` so that scrolling the canvas out of frame actually stops
 * requestAnimationFrame calls instead of burning GPU/CPU in the background.
 *
 * `rootMargin` defaults to a small negative value so animations pause
 * slightly before fully leaving the viewport rather than right at the edge,
 * avoiding visible pop-in/out on fast scrolls.
 */
export function useInViewport<T extends HTMLElement>(options?: {
  rootMargin?: string;
  threshold?: number;
}) {
  const ref = useRef<T | null>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      {
        rootMargin: options?.rootMargin ?? "-10% 0px -10% 0px",
        threshold: options?.threshold ?? 0.01,
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [options?.rootMargin, options?.threshold]);

  return [ref, isInView] as const;
}
