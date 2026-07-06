# Qymny (قيّمني) — AI Resume Analyzer
## Architecture & Design Rationale

## 1. Design direction (why it looks the way it does)

"Qymny" means *evaluate me*. The whole product is a verdict machine: you feed it
a resume + a job description, and it hands back a number and a diagnosis. The
UI should feel like an **instrument panel for a scan**, not a marketing site
with a chatbot bolted on.

**Palette**
| Token | Hex | Role |
|---|---|---|
| `--ink` | `#0B0F19` | App background — near-black but with a blue undertone, not pure black |
| `--surface` | `#141A2A` | Cards, panels |
| `--line` | `#2A3350` | Hairline borders, grid |
| `--foreground` | `#EDEFF7` | Primary text |
| `--signal` | `#3FE0C5` | The radar sweep / active-scan color |
| `--verdict` | `#E8B84B` | The score itself — warm gold, deliberately *not* green/red so a 62% doesn't read as "failing" |
| `--danger` | `#E2634F` | Critical gaps only |

**Type**
- Display: **Fraunces** (variable, high-contrast serif) — used only for the score number and section titles. It gives the "verdict" a printed, almost certificate-like authority instead of looking like another SaaS dashboard.
- Body (Latin): **Inter**
- Body (Arabic): **IBM Plex Sans Arabic** — geometric weight-match to Inter so the bilingual layout doesn't feel bolted together
- Data/mono: **JetBrains Mono** — used for keyword chips, ATS-parsed tokens, JSON-ish fragments

**Signature element**: the **Analysis Radar** — a circular sweep that scans a mesh of floating "resume data points" (skills, dates, keywords) and resolves into the score wheel. It's the one moment of real spectacle; everything else (nav, cards, footer) is quiet and grid-disciplined.

**Motion posture**: one orchestrated GSAP timeline on load (hero text split + mesh parallax), Framer Motion for everything stateful and reactive (upload states, score reveal, RTL/LTR layout swaps), Lenis underneath both so scroll-linked GSAP triggers stay buttery. No incidental hover confetti — motion only appears where it encodes a state change (uploading → scanning → scored).

---

## 2. File architecture

```
qymny/
├─ app/
│  ├─ layout.tsx                 # Root layout: fonts, <html dir>, JSON-LD, Providers
│  ├─ page.tsx                   # Landing page (Server Component, streams content)
│  ├─ globals.css
│  ├─ manifest.ts                # Web app manifest (installable PWA)
│  ├─ sitemap.ts / robots.ts     # SEO
│  └─ api/
│     └─ analyze/
│        └─ route.ts             # Edge/Node route: PDF parse -> LLM -> score JSON
│
├─ components/
│  ├─ providers/
│  │  ├─ SmoothScrollProvider.tsx   # Lenis + GSAP ScrollTrigger proxy, RTL-aware
│  │  └─ MotionProvider.tsx         # Framer MotionConfig + reduced-motion + LazyMotion
│  │
│  ├─ hero/
│  │  ├─ HeroCanvas.tsx             # next/dynamic wrapper, ssr:false, IO-gated
│  │  ├─ Scene.tsx                  # R3F <Canvas> content: DataMesh + cursor parallax
│  │  └─ shaders/
│  │     ├─ dataMesh.vert.ts
│  │     └─ dataMesh.frag.ts
│  │
│  ├─ upload/
│  │  ├─ UploadScanner.tsx          # Dropzone + state machine (idle/uploading/scanning/done)
│  │  └─ AnalysisRadar.tsx          # Framer+GSAP scan sequence, Lottie pulse, SVG score ring
│  │
│  └─ seo/
│     └─ JsonLd.tsx                 # WebApplication + FAQ + SoftwareApplication schema injector
│
├─ lib/
│  ├─ gsapConfig.ts              # Single place plugins are registered (tree-shake safe)
│  ├─ api.ts                     # Typed fetch wrapper for /api/analyze
│  └─ useInViewport.ts           # Shared IntersectionObserver hook (freezes canvases/Lottie)
│
├─ public/
│  ├─ ai-plugin.json             # Machine-readable capability manifest for agents
│  └─ lottie/scan-pulse.json
│
└─ README_ARCHITECTURE.md
```

**Why this split:**
- Every animation-heavy leaf (`HeroCanvas`, `AnalysisRadar`, Lottie) is its own file so each can be `next/dynamic(..., { ssr: false })`'d independently — the initial HTML payload for `page.tsx` never includes Three.js or Lottie's parser.
- `lib/gsapConfig.ts` is the *only* file that calls `gsap.registerPlugin`. Importing GSAP anywhere else imports the already-configured singleton, so ScrollTrigger/SplitText aren't duplicated across chunks.
- `providers/` wraps `app/layout.tsx` as Client Components, keeping `layout.tsx` and `page.tsx` themselves as Server Components for SSR/streaming.
