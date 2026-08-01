# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

"The Salt" — a gamified Bible learning SPA (XP, levels, achievements, AI-generated quizzes). Vite + React 19 + TypeScript, Redux Toolkit, react-router-dom v7 (`HashRouter`), framer-motion, lucide-react, `@google/genai`. Scaffolded from Google AI Studio.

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

Requires `GEMINI_API_KEY` in `.env.local`. `vite.config.ts` injects it as both `process.env.API_KEY` and `process.env.GEMINI_API_KEY`.

There is no test framework, no typecheck script (`tsconfig.json` is `noEmit`; run `npx tsc` manually), and no CI.

## Known-broken state — read before doing anything else

**`npm run build` currently fails.** Root [index.tsx](index.tsx) and [App.tsx](App.tsx) import `./store`, `./components/*`, and `./services/geminiService`, but those directories live under [src/](src/). Files inside `src/` are consistent with each other and correctly reach the root modules via `../types` / `../constants`; only the two root entry files are wrong. The minimal fix is rewriting those imports to `./src/store`, `./src/components/…`, `./src/services/…` — note that moving `App.tsx` into `src/` instead would break its `./constants` import.

Other scaffolding debris worth knowing about:

- [index.html](index.html) links a nonexistent `/index.css` (Vite warns at build), loads `index.tsx` twice (relative + absolute), and carries an esm.sh importmap duplicating every npm dependency. The importmap is inert under Vite bundling.
- [eslint.config.js](eslint.config.js) has no `ignores` and no `languageOptions.globals`. So `npm run lint` lints `dist/` (~517 of ~643 reported problems come from one bundled asset), and every `window`/`document`/`process`/`console` in source trips `no-undef`. Lint output is not currently a useful signal. [.eslintrc.json](.eslintrc.json) is legacy and ignored — flat config wins.

## Architecture

### Styling: no Tailwind build step

Tailwind comes from the CDN `<script>` in [index.html](index.html). Its config is injected **at runtime** by `initializeTheme()` in [theme.ts](theme.ts), called from `index.tsx` before React mounts. There is no `tailwind.config.js` and no CSS file.

To change design tokens, edit [theme.ts](theme.ts): `themeConfig` for the Tailwind extend block, and the `globalCss` template string for CSS custom properties. The `biblical-*` color names (`biblical-main`, `biblical-card`, `biblical-text`, `biblical-muted`, `biblical-border`, `biblical-highlight`) map to CSS variables that flip under `.dark`; `biblical-orange` (`#FF6500`) is the fixed accent. Dark mode is class-based — `App.tsx` toggles `.dark` on `documentElement` and persists the choice to `localStorage`.

### Domain model

[types.ts](types.ts) — `Path` → `Subject[]` → `Question[]`. `Question` is a union-by-`type` discriminated on `QuestionType` with optional per-type fields (`options`/`correctIndex`, `correctAnswer`, `pairs`, `correctOrder`).

Two sources of paths coexist: the built-in curriculum in `PATHS` ([constants.ts](constants.ts)) and user-authored ones in Redux `user.customPaths`. Any lookup must consider both — the codebase does this with `[...PATHS, ...customPaths]` in [Quiz.tsx](src/components/Quiz/Quiz.tsx), [LessonView.tsx](src/components/LessonView/LessonView.tsx), and `ensurePathIsRead` in [userSlice.ts](src/store/userSlice.ts).

### State

One Redux slice: `user` ([src/store/userSlice.ts](src/store/userSlice.ts)), holding the whole `UserProfile`. **Nothing is persisted** — progress resets on reload. Only the theme survives, via `localStorage`.

Progression is derived from two ID lists rather than mutating `Subject.isLocked`:

- `readPathIds` — set by `markPathRead` when a lesson opens; gates the *first* subject of a path.
- `completedSubjectIds` — set by `completeQuiz`; subject *i* unlocks when subject *i-1* is in this list.

That gating rule is implemented independently in [DesktopPathSection.tsx](src/components/Dashboard/DesktopView/DesktopPathSection.tsx) and [MobilePathSection.tsx](src/components/Dashboard/MobileView/MobilePathSection.tsx) — change both together.

### XP and leveling

Canonical math is [src/utils/xp.ts](src/utils/xp.ts). `XP_PER_LEVEL_BASE = 100`; the threshold to leave level *N* is `N * 100`, so cumulative XP for level *N* is `100 * (N-1) * N / 2`. `calculateNewLevel` loops to handle multi-level jumps and returns residual XP within the new level.

Caveat: [App.tsx](App.tsx) re-implements this loop against a framer-motion `useSpring` over cumulative XP, so the nav progress bar animates through intermediate levels. Any change to the leveling curve must be made in **both** places.

### Achievements

Declarative in `ACHIEVEMENTS` ([constants.ts](constants.ts)) — each entry has a `condition: (user) => boolean` predicate and an `icon` *string* resolved to a lucide component at render time. `checkAchievements()` in the slice runs after every XP-granting reducer and appends newly-satisfied IDs to `unlockedAchievements`.

### Gemini integration

All AI calls are in [src/services/geminiService.ts](src/services/geminiService.ts): `getDailyVerse` (`gemini-3-flash-preview`), `generateQuestionsForSubject` and `generateLessonContent` (`gemini-3-pro-preview`). All three use `responseMimeType: 'application/json'` with an explicit `responseSchema`.

**Every one of them swallows errors and returns hardcoded fallback content** (a Numbers 6:24 verse, `getMockQuestions()`, a placeholder lesson). A missing or invalid API key therefore looks like a working app serving stale content — check the console when output seems wrong.

Quiz generation is filtered by user preferences: `preferences.questionTypes` selects which `QuestionType`s the model may emit, with `multiple-choice` always forced in.

### Quiz flow

[Quiz.tsx](src/components/Quiz/Quiz.tsx) orchestrates: difficulty selection → fetch (skipped when the subject ships static `questions`, as custom paths do) → per-type renderer dispatch → `validateAnswer` switch → `FinishPopup` → `dispatch(completeQuiz(...))`. Question renderers live in [src/components/Quiz/QuestionTypes/](src/components/Quiz/QuestionTypes/) and share the props shape `{ question, onAnswer, disabled, showResult, userAnswer }`. Adding a `QuestionType` means touching the type union, the renderer switch, `validateAnswer`, the Gemini `responseSchema`, and `UserPreferences.questionTypes`.

Retry behavior: `preferences.allowRetry` permits re-answering, but only on non-`hard` difficulty, and a retried question no longer scores.

## Conventions

- Prettier (enforced as an eslint error via `prettier/prettier`): **no semicolons**, single quotes, 100 cols, `arrowParens: 'avoid'`, LF.
- `@typescript-eslint/consistent-type-imports` is an error — use `import type { … }` for type-only imports.
- Components live at `src/components/<Feature>/<Feature>.tsx` with sub-components in nested folders; several features expose a barrel `index.ts` (e.g. `LessonView/components/`, `DailyVerseStory/Components/`).
- The `@/*` alias (project root) is configured in both `vite.config.ts` and `tsconfig.json` but unused — existing code uses relative imports.
- Routes are declared inline in `App.tsx`; `/lesson/:pathId` and `/quiz/:subjectId` are each wrapped in `ErrorBoundary`.
