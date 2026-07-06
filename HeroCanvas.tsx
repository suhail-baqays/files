"use client";

import dynamic from "next/dynamic";
import { useInViewport } from "@/lib/useInViewport";

/**
 * HeroCanvas
 * -----------
 * This is the ONLY file that imports "./Scene" (which pulls in
 * @react-three/fiber + three). By dynamic()-importing it with `ssr: false`:
 *   - Three.js/R3F are excluded from the server-rendered HTML entirely.
 *   - They ship in their own chunk, requested only after hydration.
 *   - The Lighthouse "render-blocking JS" and "unused JS" audits stay clean
 *     because this ~150kb+ dependency never touches the critical path.
 *
 * The IntersectionObserver gate goes one step further than lazy-loading:
 * once the hero scrolls out of view, the <Canvas> UNMOUNTS (not just
 * "pauses"), which tears down the WebGL context, GPU buffers, and the
 * render loop's rAF callback. Scrolling back up remounts it cleanly.
 */
const Scene = dynamic(() => import("./Scene"), {
  ssr: false,
  loading: () => <HeroFallback />,
});

function HeroFallback() {
  // A static, CSS-only gradient stand-in. This is what actually paints for
  // LCP — cheap, immediate, and visually consistent with the eventual
  // canvas so there's no jarring swap once WebGL takes over.
  return (
    <div
      aria-hidden
      className="absolute inset-0 -z-10"
      style={{
        background:
          "radial-gradient(60% 60% at 50% 40%, rgba(63,224,197,0.14), transparent 70%)",
      }}
    />
  );
}

export default function HeroCanvas() {
  const [ref, isInView] = useInViewport<HTMLDivElement>({
    rootMargin: "0px 0px -20% 0px",
  });

  return (
    <div ref={ref} className="absolute inset-0 -z-10" aria-hidden="true">
      {isInView ? <Scene /> : <HeroFallback />}
    </div>
  );
}
