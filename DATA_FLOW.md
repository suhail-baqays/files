# Data Flow: Upload → Score, without dropping a frame

## The path

```
[UploadScanner] --FormData(resume, jobDescription)--> [POST /api/analyze]
                                                              |
                                                   extractTextFromPdf()
                                                   (Node runtime, off main thread)
                                                              |
                                                   scoreResumeAgainstJob()
                                                   GPT-4o, JSON mode, 1 call
                                                              |
                                              { score, gaps, missingKeywords, ... }
                                                              |
[UploadScanner] <----------------------- JSON response ------+
       |
       sets stage -> "revealing" -> AnalysisRadar animates ring to score
```

## Why the client stays smooth while this happens

**1. The network wait has a real job in the animation, not a spinner.**
`stage` moves `uploading -> scanning -> revealing -> done`. "Scanning" is not
decoration bolted onto a loading state — it *is* the loading state. The GSAP
sweep in `AnalysisRadar` runs on an indefinite `repeat: -1` timeline that
doesn't know or care how long the `fetch` takes; when the response resolves,
`UploadScanner` flips `stage`, and the radar's `useEffect` decays the sweep's
`timeScale` to 0 instead of unmounting it. No layout shift, no popped-in
spinner-to-content swap.

**2. Nothing expensive runs on the main thread during the request.**
- The 3D hero (`HeroCanvas`) is a separate, viewport-gated component. By the
  time someone has scrolled to the upload section and is waiting on a
  response, the hero's `<Canvas>` has already unmounted (see
  `useInViewport`) — its render loop isn't competing for frame budget.
- `SplitText`'s char-level DOM nodes from the hero's load-in animation are
  reverted (`split.revert()`) once that timeline completes, so they don't
  linger as extra elements for the browser to layout/paint.
- PDF parsing and the LLM call both happen in the Node route handler, never
  in the browser. The client's only job during the wait is running the
  radar's `transform`/`opacity`-only animations — both are compositor-only
  properties, so they animate on the GPU thread and keep 60fps even if the
  main thread briefly blocks on React re-renders.

**3. GSAP and Framer Motion are synced to one clock, not two.**
`SmoothScrollProvider` drives Lenis from `gsap.ticker` instead of running
Lenis' own `requestAnimationFrame` loop in parallel. Framer Motion's
animations are independent of both (it has its own internal scheduler tied
to rAF), but because none of the three libraries fight over layout
properties — GSAP/Lenis only ever touch `transform`/scroll position, Framer
in this build only ever animates `opacity`/`transform`/SVG `stroke*`
attributes — there's no read-write layout thrashing between them.

**4. The response is small and shaped once.**
The API returns one flat JSON object (`score`, `strengths`, `gaps`,
`missingKeywords`, `atsWarnings`, `language`) — no follow-up requests to
hydrate the result. `AnalysisRadar` and the keyword-chip list both animate
off values that are already fully known the instant the response lands, so
there's no cascading "loading" state within the results view itself.

**5. Everything heavy is behind `next/dynamic(..., { ssr: false })`.**
Three.js, Lottie, and (if added later) any charting library each live in
their own dynamically-imported component. The initial bundle for `page.tsx`
contains none of them — they're requested only when their trigger condition
(hero in viewport, file dropped) actually occurs, keeping Time-to-Interactive
low regardless of how visually rich the page becomes.
