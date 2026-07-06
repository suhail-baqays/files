/**
 * lib/gsapConfig.ts
 * ------------------
 * The ONLY file allowed to call gsap.registerPlugin(). Every other module
 * imports `gsap` from here rather than from "gsap" directly, so:
 *   1. Plugins are registered exactly once (avoids "already registered"
 *      warnings and duplicate plugin instances across dynamic chunks).
 *   2. Tree-shaking stays intact — modules that don't need ScrollTrigger
 *      still only pull in what they import.
 *   3. Global GSAP defaults (ease, duration) are consistent app-wide.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);

  gsap.defaults({
    ease: "power3.out",
    duration: 0.9,
  });

  // Global timescale reduction under prefers-reduced-motion. This makes
  // *every* GSAP tween in the app near-instant rather than requiring each
  // component to remember to check the media query individually.
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches) {
    gsap.globalTimeline.timeScale(50);
  }
}

export default gsap;
export { ScrollTrigger, SplitText };
