# CLAUDE.md

Guidance for Claude Code (claude.ai/code) working with code in this repo.

## Project

"The Salt" — gamified Bible learning SPA (XP, levels, achievements, quizzes). Vite + React 19 + TypeScript, Redux Toolkit, react-router-dom v7 (`HashRouter`), framer-motion, lucide-react. Scaffolded from Google AI Studio.

## Commands

```bash
npm install
npm run dev        # vite dev server, port 3000, host 0.0.0.0
npm run build      # vite build → dist/
npm run preview
npm run lint       # eslint . (see caveats below)
npm run lint:fix
npm run format     # prettier --write .
```

No test framework, no typecheck script (`tsconfig.json` is `noEmit`; run `npx tsc` manually), no CI.

## Known-broken state — read before doing anything else

`npm run build` succeeds. Scaffolding debris still present:

- [index.html](index.html) links nonexistent `/index.css` (Vite warns at build), loads `index.tsx` twice (relative + absolute), carries esm.sh importmap duplicating every npm dependency. Importmap inert under Vite bundling.
- [eslint.config.js](eslint.config.js) has no `ignores`, no `languageOptions.globals`. `npm run lint` lints `dist/` (~517 of ~643 problems from one bundled asset), every `window`/`document`/`process`/`console` trips `no-undef`. Lint output not useful. [.eslintrc.json](.eslintrc.json) legacy, ignored — flat config wins.

## Architecture

### Styling: no Tailwind build step

Tailwind from CDN `<script>` in [index.html](index.html). Config injected **at runtime** by `initializeTheme()` in [theme.ts](theme.ts), called from `index.tsx` before React mounts. No `tailwind.config.js`, no CSS file.

Change design tokens in [theme.ts](theme.ts): `themeConfig` for Tailwind extend block, `globalCss` template string for CSS custom properties. `biblical-*` color names (`biblical-main`, `biblical-card`, `biblical-text`, `biblical-muted`, `biblical-border`, `biblical-highlight`) map to CSS variables flipping under `.dark`; `biblical-orange` (`#FF6500`) fixed accent. Dark mode class-based — `App.tsx` toggles `.dark` on `documentElement`, persists to `localStorage`.

### Domain model

[types.ts](types.ts) — `Path` → `Subject[]` → `Question[]`. `Question` union-by-`type` on `QuestionType` with optional per-type fields (`options`/`correctIndex`, `correctAnswer`, `pairs`, `correctOrder`).

Two path sources: built-in curriculum in `PATHS` ([constants.ts](constants.ts)), user-authored in Redux `player.customPaths`. Lookups must consider both — centralized in [src/utils/paths.ts](src/utils/paths.ts) (`getAllPaths`, `findPathById`, `findPathBySubjectId`), used by [Quiz.tsx](src/components/Quiz/Quiz.tsx), [LessonView.tsx](src/components/LessonView/LessonView.tsx), and `ensurePathIsRead` in [playerReducer.ts](src/store/reducers/playerReducer.ts).

### State

Redux slices: `player` ([src/store/reducers/playerReducer.ts](src/store/reducers/playerReducer.ts), holds the whole `UserProfile` — there is no separate `user` slice, `player` *is* the user), plus `achievements`, `dailyVerse`, `questions`, `trails`. **Nothing persisted** — progress resets on reload. Only theme survives via `localStorage`.

Progression derived from two ID lists, not mutating `Subject.isLocked`:

- `readPathIds` — set by `markPathRead` when lesson opens; gates *first* subject of path.
- `completedSubjectIds` — set by `completeQuiz`; subject *i* unlocks when subject *i-1* in list.

Gating rule centralized in [src/utils/pathProgress.ts](src/utils/pathProgress.ts) (`isSubjectUnlocked`), called from both [DesktopPathSection.tsx](src/components/Dashboard/DesktopView/DesktopPathSection.tsx) and [MobilePathSection.tsx](src/components/Dashboard/MobileView/MobilePathSection.tsx).

### XP and leveling

Canonical math in [src/utils/xp.ts](src/utils/xp.ts). `XP_PER_LEVEL_BASE = 100`; threshold to leave level *N* is `N * 100`, cumulative XP for level *N* is `100 * (N-1) * N / 2`. `calculateNewLevel` loops for multi-level jumps, returns residual XP.

[App.tsx](App.tsx) re-implements loop against framer-motion `useSpring` over cumulative XP, nav bar animates through intermediate levels. Any leveling curve change must touch **both** places.

### Achievements

Declarative in `ACHIEVEMENTS` ([constants.ts](constants.ts)) — each entry has `condition: (user) => boolean` predicate, `icon` *string* resolved to lucide component at render time. `checkAchievements()` runs after every XP-granting reducer, appends newly-satisfied IDs to `unlockedAchievements`.

### Services: dev/prod split, no Gemini

Gemini (`@google/genai`) is decommissioned — removed entirely, not swapped for a real backend yet. [src/services/](src/services/) splits every domain (`quiz`, `lesson`, `dailyVerse`, `trails`, `achievements`, `player`) into `dev/` (mock — the only live implementation today) and `prod/` (stub that throws — no backend contract exists yet). [src/services/index.ts](src/services/index.ts) picks between them with Vite's native `import.meta.env.DEV`. Async actions call the service; they never fabricate a response inline.

Quiz generation filtered by preferences: `preferences.questionTypes` selects which `QuestionType`s the mock may emit, `multiple-choice` always forced.

### Quiz flow

[Quiz.tsx](src/components/Quiz/Quiz.tsx) orchestrates: difficulty → `initializeQuizPage` thunk (skipped for static `questions` in custom paths, dispatched straight into the `questions` reducer instead) → per-type renderer dispatch → `validateAnswer` switch (delegates to [src/utils/answerValidation.ts](src/utils/answerValidation.ts), also used by `MatchingQuestion`/`OrderingQuestion`/`FillBlankQuestion` for their own display-side correctness checks) → `FinishPopup` → `dispatch(completeQuiz(...))`. Renderers at [src/components/Quiz/QuestionTypes/](src/components/Quiz/QuestionTypes/), share props `{ question, onAnswer, disabled, showResult, userAnswer }`. Adding a `QuestionType` touches the type union, renderer switch, `validateAnswer`, `answerValidation.ts`, `UserPreferences.questionTypes`.

`preferences.allowRetry` permits re-answering on non-`hard` difficulty only; retried questions don't score.

`LessonView.tsx` fetches lesson content through the `initializeLessonViewPage` thunk (same fetch/branch/`markPathRead` orchestration, resolves into local `useState` rather than Redux — no other component reads lesson content).

## Conventions

- Prettier (eslint error via `prettier/prettier`): **no semicolons**, single quotes, 100 cols, `arrowParens: 'avoid'`, LF.
- `@typescript-eslint/consistent-type-imports` error — use `import type { … }` for type-only imports.
- Components live at `src/components/<Feature>/<Feature>.tsx` with sub-components in nested folders; several features expose barrel `index.ts` (e.g. `LessonView/components/`, `DailyVerseStory/Components/`).
- `@/*` alias (project root) configured in `vite.config.ts`, `tsconfig.json`; mixed with relative imports depending on the file/era — both resolve.
- Routes declared inline in `App.tsx`; `/lesson/:pathId` and `/quiz/:subjectId` each wrapped in `ErrorBoundary`.