# CareerOS — Connected Career Intelligence

Live Preview: Deploy to Cloud Run or run locally on `http://localhost:3000`
CI Status: `.github/workflows/ci.yml` (`lint`, `typecheck`, `test:coverage`, `build`, `test:e2e`)

CareerOS unifies career discovery, skill roadmaps, learning tracks, portfolio projects, opportunities, professional identity, job matching, and an AI Career Agent around one shared student profile (`careerEngine`).

## Problem Statement Alignment

| Building block | Question it answers | Main files | How it connects to the shared profile |
|---|---|---|---|
| Discover | Where should I start? | `src/features/discover` | Writes goal and interests to the profile |
| Roadmap | What's next? | `src/features/roadmap` | Milestones update skills via `careerEngine` |
| Learn & Upskill | What should I learn? | `src/features/learn` | Reads skill gaps computed by the engine |
| Build & Showcase | What can I create? | `src/features/build` | Completed projects raise skill levels |
| Opportunities | Where can I participate? | `src/features/opportunities` | Filtered by goal and gaps; demo data labelled |
| Professional Identity | How do I present myself? | `src/features/identity` | Resume bullets built from completed projects |
| Internships & Jobs | How do I get selected? | `src/features/jobs` | Skill-match compares profile vs role needs |
| AI Career Agent | Make everything connected | `src/features/agent` | Uses the full profile; shows Next Best Action |

## Confusion to Clarity (Demo Student)

- **Before CareerOS (Confusion)**: Aarav Mehta (B.Tech CS, Year 2) juggles scattered tutorials, an empty resume, and unranked internship applications without knowing which skill gap blocks his AI Engineer readiness.
- **With CareerOS (Clarity)**: Clicking **Try Demo Student** loads Aarav's baseline profile (`48%` readiness, largest gap in `Model Evaluation` at `25/80`). Completing a milestone in **Roadmap** or shipping a project in **Build & Showcase** immediately raises his skill score, updates his **Dashboard** readiness chart, generates quantified resume bullets in **Professional Identity**, recalculates **Internships & Jobs** match percentages, and updates the **Next Best Action** in **AI Career Agent**.

## Try the Demo in 3 Minutes

1. Open `/` and click **Try Demo Student** to load Aarav Mehta's baseline profile.
2. Inspect the **Goal Readiness** metric (`data-testid="readiness-score"`), the **Skill Proficiency vs. Target** chart (or its accessible table toggle), and the **Next Best Action** recommendation.
3. Visit **Roadmap** (`/roadmap`) and click **Mark Complete** on the top priority milestone.
4. Observe the live **What changed across your CareerOS profile** status notice, then visit **Dashboard** (`/dashboard`) to verify readiness increased and **Next Best Action** updated.
5. Visit **Build & Showcase** (`/build`) to ship a project, then open **Professional Identity** (`/identity`) and **Internships & Jobs** (`/jobs`) to see newly synthesized resume bullets and higher role match percentages.

## Security, Resilience & Accessibility Highlights

- **Server-side AI & Validation**: Express middleware applies `helmet`, strict CORS allowlist, `50kb` JSON body limits, `express-rate-limit` (20 req/min on AI endpoints), Zod request/response validation, and stack-trace-free error responses with `errorId`.
- **Resilience**: Gemini calls (`gemini-4-hydrogen` via `@google/genai`) use `AbortController` timeouts, exponential backoff (`withRetry`), SHA-256 bounded `TtlCache`, and automatic deterministic fallback labeled `"Deterministic fallback"` in the UI (and `"AI-generated via Gemini"` when live Gemini output is returned).
- **WCAG 2.1 AA**: Skip-to-content link, single `<h1>` per page, `RouteAnnouncer` focus + live-region announcements, `AccessibleChart` table fallback, high-contrast colors, `prefers-reduced-motion` support, and automated `jest-axe` checks across every page.

## Verification Commands & Measured Results

```bash
npm run lint
npm run typecheck
npm run test:coverage
npm run build
npm run test:e2e
```

Verified locally in this workspace:
- `npm run lint` (`eslint . --max-warnings=0`): passed with 0 errors and 0 warnings.
- `npm run typecheck` (`tsc --noEmit`): passed.
- `npm run test:coverage` (`vitest run --coverage`): 5 test files, 41/41 tests passed (Statements `92.81%`, Branches `80.62%`, Functions `90.72%`, Lines `94.61%`).
- `npm run build` (`vite build`): passed.
- `npm run test:e2e` (`playwright test`): Playwright browser binary is not preinstalled in this container (`npx playwright install --with-deps chromium` runs it in `.github/workflows/ci.yml`).

## Honest Limitations

- Opportunities and job listings use labeled local demo datasets (`Demo data`) rather than live external job board APIs.
- Default persistence uses browser `localStorage` (`PERSISTENCE_MODE="demo"`); multi-device persistence requires configuring a database backend.
- When `GEMINI_API_KEY` is unset, `/api/discover` and `/api/agent` return deterministic rule-based responses and display a clear fallback mode banner.
