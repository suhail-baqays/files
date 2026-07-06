"use client";

/**
 * SmoothScrollProvider
 * ---------------------
 * Wraps Lenis and syncs it to GSAP's ticker + ScrollTrigger so every
 * scroll-driven animation in the app (parallax, text reveals, radar
 * progress) reads from the SAME scroll source. Without this sync you get
 * the classic "GSAP animations feel one frame behind the scroll" bug.
 *
 * Also respects `prefers-reduced-motion` and RTL documents (Arabic layout),
 * since Lenis' default horizontal/gesture assumptions differ under dir="rtl".
 */

import { createContext, useContext, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "@/lib/gsapConfig";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface SmoothScrollContextValue {
  lenis: Lenis | null;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({ lenis: null });

export const useSmoothScroll = () => useContext(SmoothScrollContext);

export default function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Respect user preference: skip momentum scrolling entirely, let the
    // browser's native (accessible, predictable) scroll behavior take over.
    if (prefersReducedMotion) {
      ScrollTrigger.refresh();
      return;
    }

    const isRTL = document.documentElement.dir === "rtl";

    const instance = new Lenis({
      duration: 1.1,
      easing: (t: number) => 1 - Math.pow(1 - t, 3), // easeOutCubic
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.15,
      // Arabic pages still scroll vertically; only inline direction flips.
      // Lenis needs no special RTL flag for vertical scroll, but we keep
      // the hook here in case a horizontal marquee section is added later.
      infinite: false,
    });

    lenisRef.current = instance;
    setLenis(instance);

    // Drive Lenis from GSAP's ticker (already synced to requestAnimationFrame
    // at a fixed rate), instead of running two separate rAF loops.
    const onTick = (time: number) => {
      instance.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Every time Lenis fires a scroll event, tell ScrollTrigger to
    // recompute — this is what keeps pinned/parallax sections glued
    // to the (now virtualized) scroll position.
    instance.on("scroll", ScrollTrigger.update);

    ScrollTrigger.scrollerProxy(document.body, {
      scrollTop(value) {
        if (arguments.length && value !== undefined) {
          instance.scrollTo(value, { immediate: true });
        }
        return instance.scroll;
      },
      getBoundingClientRect() {
        return {
          top: 0,
          left: 0,
          width: window.innerWidth,
          height: window.innerHeight,
        };
      },
    });

    ScrollTrigger.addEventListener("refresh", () => instance.resize());
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(onTick);
      instance.destroy();
      lenisRef.current = null;
      setLenis(null);
    };
  }, []);

  return (
    <SmoothScrollContext.Provider value={{ lenis }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
