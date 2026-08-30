# Frontend Architecture Refactor Plan

## 0. Absolute Rules (non-negotiable)

These rules take priority over any other instruction in this document:

1. **No UI may be touched, altered, or added.** JSX, markup, styles, classes, visual structure, text, layout — none of that is in scope for this refactor. If a change would "improve" the UI, it is not part of this work.
2. **No existing functionality may break.** The app's observable behavior before and after the refactor must be identical. **Named exception:** the Gemini integration is decommissioned as part of this pass (see §0.6) — that is a deliberate, explicitly authorized break in observable behavior, not an oversight. No other functionality gets this exception.
3. **No type shape may change.** This governs domain types (`types.ts`) and the return shapes of selectors, reducers, and services — the data that flows between components. It does **not** protect `RootState`'s top-level key topology: rule 5 requires removing the `user` key, which is a state-tree shape change by necessity, not a violation.
4. **The pattern already adopted in the project must be spread, not reinvented.** `initializePages` (screen-initialization async actions), reducers, and selectors follow the pattern already established in `player`/`achievements` — **once that pattern itself is corrected (see §5)**. Don't propagate the pattern's current bug (async actions that never call a service).
5. **The `user` slice must stop existing.** `user` and `player` represent the same domain, but `userSlice` currently has more mixed-in logic than `playerReducer`. Everything in `userSlice` must be migrated to the correct reducer/selector — mostly `player` — without leaving a residual slice or creating a new one to hold whatever's left over.
6. **Gemini is fully decommissioned.** `geminiService.ts`, the `@google/genai` dependency, and `GEMINI_API_KEY` env wiring are deleted outright, not left as dead code. There is no real backend yet for any domain (`quiz`/`lesson`/`dailyVerse`/`trails`/`achievements`/`player`). Until one exists: `dev/` implementations (mocks) are the sole live behavior everywhere, and `prod/` implementations are unimplemented stubs — no endpoint shape, payload, or contract gets invented to fill them in.
7. **No test framework gets introduced.** Not now, not deferred. Any language elsewhere in this document implying tests should be added or updated is superseded by this rule — "testable in isolation" is a design property (pure functions, narrow selectors) to be achieved, not a test suite to be written.

## 1. Objective

Refactor the frontend application to pull out of the components as much business logic, state logic, calculations, transformations, and control flow as possible — leaving `.tsx` components with little to no business logic.

All of that logic should migrate to the appropriate layer:
- Redux (reducers/actions) for state and transitions;
- selectors for reading and deriving data;
- formatters/helpers (pure functions) for transformations that don't depend on global state;
- asyncActions for async orchestration;
- services for external communication.

The success criterion is not "fewer lines in the component" — it's a **component that's easy to test in isolation**, because all the logic it used to hold now lives in pure, testable units outside the React tree.

The application already has a Redux structure organized as:

```text
src/
├── asyncActions/
├── components/
├── services/
└── store/
    ├── reducers/
    └── selectors/
```

The reducers and selectors currently represent mostly the main screens/domains of the app:

```text
achievements
dailyVerse
player
questions   (reducer exists but isn't wired into store/index.ts yet)
trails      (reducer exists but isn't wired into store/index.ts yet)
```

Each main screen has several smaller components inside `src/components`, including `Dashboard`, `LessonView`, `Quiz`, and `CreationMode`. Of those, only `LessonView` and `Quiz` turn out to have real async work to centralize (§5/§7) — Dashboard's data arrives via a JSX prop, CreationMode has no fetching at all. `player`/`Profile` already has an initialization async action, but it doesn't yet follow the correct pattern — it fabricates a response instead of calling a service (§5).

The current problem is that a significant portion of the logic is still implemented directly in the components, causing parent and child components to have responsibilities beyond presentation and interaction.

## 2. Architectural Principle

The refactor should follow this separation of responsibilities:

### Components

Components should be responsible mainly for:
- rendering (unchanged — the existing UI is untouchable);
- receiving props;
- UI events;
- dispatching actions;
- reading state via selectors;
- composing other components.

Avoid in components:
- business rules;
- complex calculations;
- complex data transformation;
- decisions related to global state;
- rule duplication;
- page initialization logic;
- direct manipulation of complex Redux structures.

A component should preferably do something close to:

```ts
const data = useSelector(selectSomething)

const handleAction = () => {
  dispatch(someAction())
}

return (...) // JSX unchanged
```

## 3. Reducer Responsibilities

Reducers should be responsible for:
- storing the domain's state;
- updating the state;
- executing synchronous state transitions;
- encapsulating rules related to state changes.

Example:

```ts
const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    populatePlayerProfile(state, action) {
      state.profile = action.payload
    },
    updatePlayerProgress(state, action) {
      state.progress = action.payload
    },
  },
})
```

Important: don't turn the reducer into a place for HTTP calls, side effects, or async operations. Reducers must remain pure, predictable, synchronous, and free of external calls. The **shape** of the stored state doesn't change — only where the logic that produces it is called from.

## 4. Selector and Formatter/Helper Responsibilities

Selectors should concentrate rules related to reading and deriving global state. Any logic like:

```ts
const completed = achievements.filter(...)
const progress = (...)
const currentTrail = ...
const canStartLesson = ...
const formattedQuestions = ...
```

should be evaluated for extraction into selectors (when it depends on `state`) or into pure **formatters/helpers** (when it's a transformation that doesn't need to read Redux — e.g., formatting a date, normalizing text, computing something from arguments already available). This separation exists specifically to maximize testability: a pure formatter can be tested without mocking any Redux state.

Example:

```ts
export const selectCompletedAchievements = (state: RootState) =>
  state.achievements.items.filter(achievement => achievement.completed)
```

For more complex derived logic, use memoized selectors when it makes sense. The component shouldn't need to know how the state is structured internally to get a piece of derived information.

Prefer:

```ts
const canStartLesson = useSelector(selectCanStartLesson)
```

over:

```ts
const lessons = useSelector(...)
const progress = useSelector(...)
const canStartLesson = ...
```

when that rule belongs to the domain.

## 5. Async Action Responsibilities

The `src/asyncActions/` folder should be used for async operations and orchestration involving Redux — this is the pattern already established by the project and it should be spread to every screen that actually has async work to orchestrate.

Corrected reference pattern — the async action must call a service, not fabricate its own response:

```ts
export const initializePlayerProfilePage = createAsyncThunk(
  'player/updatePlayer',
  async (playerId: string, { dispatch }) => {
    const profileData = await playerService.fetchProfile(playerId)
    dispatch(updatePlayer(profileData))
  }
)
```

Three existing async actions (`initializePlayerProfilePage`, `initializeAchievementsPage`, `initializeDailyVersePage`) currently skip the service and build a fake `Response` object inline to JSON-parse — that's a bug in the "already adopted" pattern, not a pattern to mirror. All three must be fixed to call their service (`achievementsService.fetchAchievements()`, `dailyVerseService.fetchDailyVerse()` already exist and were unused) as part of this refactor. `initializeTrailsPage.ts` already does this correctly and is the pattern to copy.

**Mandatory action for this refactor:** create the missing initialization async actions, following the corrected pattern above, for the two screens whose Phase 1 inventory shows real async orchestration to centralize:

- `LessonView` → `initializeLessonViewPage`
- `Quiz` → `initializeQuizPage`

`Dashboard` and `CreationMode` are **not** in scope for a new async action:
- `Dashboard` receives its path list via a JSX prop (`App.tsx` → `<Dashboard paths={PATHS} />`), not a fetch. Making it "initialize" would mean changing that JSX line, which rule 0.1 puts out of scope.
- `CreationMode` does no fetching — it's local `useState` CRUD (drafting paragraphs/subjects/questions) that ends in a single `dispatch(createPath(...))`. There's nothing to orchestrate.

A stub thunk that dispatches nothing for either screen would be the same dead-weight problem as the deleted `geminiService.ts` — scaffolding with no behavior behind it. If either screen later gains real async work (e.g. Dashboard's paths move off the JSX prop and onto a fetch), add the async action then.

This pattern should be used when an operation:
- needs to run async code;
- needs to fetch data;
- needs to initialize a screen;
- needs to combine multiple actions;
- needs to call services;
- needs to run a sequence of operations.

The responsibility flow should roughly look like:

```text
Component
    ↓
Async Action / Thunk
    ↓
Service
    ↓
API / External Source
    ↓
Async Action
    ↓
Reducer
    ↓
Redux State
    ↓
Selector
    ↓
Component
```

## 6. Service Responsibilities — dev/prod split

The project has two runtime environments with different intended data sources:
- **dev**: data comes from local mocks;
- **prod**: data comes from HTTP requests to an external API.

**Current reality:** no such external API exists yet, for any domain. Gemini is being fully decommissioned (§0.6), not repurposed as "prod" — it was a third-party AI call, not this app's own backend, and there is no contract to inherit from it. `trails`, `achievements`, and `player` never had a backend to begin with (`PATHS`/`ACHIEVEMENTS`/`INITIAL_USER` are static constants, identical in every environment today). So for every one of the six services (`quiz`, `lesson`, `dailyVerse`, `trails`, `achievements`, `player`):
- `dev/` holds the real, currently-used implementation (today's mock/fallback behavior) — this is the only live code path right now;
- `prod/` holds a stub with no implementation (e.g. throws `Not implemented`) — do **not** invent a URL, payload shape, or contract for a backend that doesn't exist and hasn't been specified. That fabrication is exactly the kind of unrequested abstraction rule 9 forbids.

This distinction should be explicit in the folder structure, not hidden behind `if`s scattered through the code:

```text
src/services/
├── dev/
│   └── (implementations that return mocked data — the live path today)
├── prod/
│   └── (stubs — no contract exists yet; filled in once a real backend is specified)
└── index.ts (or the equivalent already existing in the project)
    → selects dev or prod depending on the current environment
```

Rules:
- the **interface/contract** of each service (function signature, input and output types) must be identical between `dev` and `prod` — whoever consumes the service (async actions) shouldn't know which of the two is active;
- selecting which implementation to use should use Vite's native `import.meta.env.DEV` — nothing like it exists in the project today, and this is zero-config Vite behavior, not a new configuration system;
- no mock should leak into the production bundle, and vice versa;
- services continue to know nothing about components and don't manipulate UI.

## 7. Migration Strategy

Don't refactor the whole application at once. The refactor should be incremental.

### Phase 1 — Analysis

Before modifying any code, analyze:

```text
src/components/
src/store/reducers/
src/store/selectors/
src/asyncActions/
src/services/
```

Build an inventory of the existing rules in the components, including `Dashboard`, `LessonView`, `Quiz`, and `CreationMode` — the four that currently have no initialization async action. Inventory showed only `LessonView` and `Quiz` actually need one (§5); `Dashboard`/`CreationMode` have no async work to centralize.

For each component, identify:

```text
Component
├── local UI state
├── business logic
├── derived data
├── Redux state access
├── async operations
├── external calls
├── event handlers
└── presentation
```

Don't modify code in this phase.

### Phase 2 — Map each rule to its domain

For each rule found, identify the correct reducer/domain.

Expected initial mapping:

```text
Achievements   → achievementsReducer / achievementsSelectors
Daily Verse    → dailyVerseReducer / dailyVerseSelector
Player/Profile → playerReducer / playerSelectors
Questions/Quiz → questionsReducer / questionSelectors (currently unwired — must be registered in store/index.ts)
Trails         → trailsReducer / trailsSelectors (currently unwired — must be registered in store/index.ts)
Dashboard      → no new async action or domain; stays as-is (§5)
LessonView     → fetched lesson content stays local `useState`, no new domain (§5) — `initializeLessonViewPage` centralizes the fetch/branch/dispatch orchestration but resolves into the component, not Redux, since no other component reads lesson content
CreationMode   → no new async action or domain; stays as-is (§5)
user (slice to eliminate) → mostly playerReducer / playerSelectors
```

**Special attention to `userSlice`:** it should stop existing as its own slice. Since `user` and `player` are the same domain, everything in `userSlice` migrates to `playerReducer`/`playerSelectors`. The merged `player` reducer keeps `updatePlayer` as its one generic partial-profile setter (`populatePlayerProfile` is deleted — `initializePlayerProfilePage` is repointed to dispatch `updatePlayer` instead). Every rule-bearing action keeps its own distinct name on `player` — `toggleRetryPreference`, `toggleQuestionTypePreference`, `markPathRead`, `createPath`, `completeQuiz`, and the `completeDailyVerse`-triggered XP/streak logic are not funneled through the generic setter, since each encodes a rule the setter can't express. Evaluate rule by rule before moving anything: whatever is a state transition goes to the `player` reducer; whatever is derivation becomes a selector; whatever is a pure calculation with no dependency on `state` becomes a formatter/helper. Don't recreate a new slice for whatever's left — everything should find its place in the structures that already exist.

Also fold `rootSelector.ts`'s hand-declared `RootState` interface (currently a second, out-of-sync `RootState` definition) into the one real `RootState` exported from `store/index.ts`.

If a rule doesn't clearly belong to any existing domain, don't immediately create a new reducer. First determine whether it:
- belongs to an existing domain;
- is pure derivation → selector or formatter/helper;
- is pure UI → stays in the component, untouched;
- is an async operation → async action;
- is external integration → service (dev/prod);
- truly requires a new domain.

### Phase 3 — Refactor the components

Start with the components that have the largest amount of business logic.

Before:

```text
Component
 ├── fetches data
 ├── transforms data
 ├── calculates progress
 ├── decides rules
 ├── updates Redux
 └── renders
```

After:

```text
Component
 ├── reads data via selectors
 ├── dispatches actions
 └── renders (JSX identical to the original)
```

Conceptual example:

Before:

```ts
const player = useSelector(state => state.player)

const completedLessons = player.lessons.filter(
  lesson => lesson.completed
)

const progress =
  completedLessons.length / player.lessons.length

const canContinue =
  progress > 0 && !player.finished
```

After:

```ts
const progress = useSelector(selectPlayerProgress)
const canContinue = useSelector(selectCanContinue)
```

The component no longer knows how these rules are implemented. What it renders doesn't change.

### Phase 4 — Create/adjust Actions

When a component is making multiple changes related to the same domain, evaluate creating a specific action. For example, avoid having the component know a sequence like:

```ts
dispatch(actionA())
dispatch(actionB())
dispatch(actionC())
```

if that represents a single domain operation. Consider turning it into:

```ts
dispatch(completeLesson(...))
```

or, if it involves async:

```ts
dispatch(completeLessonAsync(...))
```

### Phase 5 — Async Actions (including the 2 missing pages)

When an operation involves `UI → async operation → data transformation → Redux update`, evaluate extracting it to `src/asyncActions`.

This phase mandatorily includes creating:
- `initializeLessonViewPage`
- `initializeQuizPage`

following the corrected format in §5 (calling a service, not fabricating a response). `Dashboard` and `CreationMode` don't get one — no async work exists to centralize (§5). The component doesn't need to know how the data is loaded, how it's transformed, how many actions are dispatched, or which service (dev/prod) is used — it just kicks off the workflow.

### Phase 6 — Selectors and Formatters

Once the reducers are organized, review the selectors. The goal is to keep components from knowing Redux's internal structure.

Prefer:

```ts
selectPlayerProfile
selectPlayerProgress
selectCompletedLessons
selectCanContinue
```

over:

```ts
state.player.profile
state.player.lessons.filter(...)
state.player.progress > ...
```

scattered across the app. Extract to pure formatters/helpers any transformation that doesn't need to read `state` directly.

Phase 1 inventory found three concrete duplications, each resolvable as a shared formatter/helper with no change to any prop or JSX (args-only functions, called with the same values each site already has):
- subject unlock/completed gating, duplicated identically in `DesktopPathSection.tsx` and `MobilePathSection.tsx`;
- per-question-type answer validation, duplicated between `Quiz.tsx`'s `validateAnswer` and the display-side correctness checks inside `MatchingQuestion.tsx`/`OrderingQuestion.tsx`;
- the dual-source path lookup (`PATHS`/`customPaths`), done as `[...PATHS, ...customPaths]` in `Quiz.tsx` and as `PATHS.find(...) || customPaths.find(...)` in `LessonView.tsx` — two idioms for the same rule, worth one shared helper.

### Phase 7 — Review parent components

A parent component shouldn't accumulate rules just because it needs to coordinate several children. If the parent has logic like `calculate state → decide rule → transform data → pass result to children`, evaluate whether that responsibility can be moved to Redux/selectors/formatters. The goal is for the parent to be mainly responsible for composition — the JSX tree doesn't change:

```tsx
<Page>
  <Header />
  <Content />
  <Quiz />
  <Footer />
</Page>
```

### Phase 8 — Review child components

Each child component should be analyzed individually. Ask: "does this component actually need to know this rule?" If the answer is no, replace the rule with `useSelector(...)` or `dispatch(...)`, without touching what's rendered.

Don't move purely visual logic to Redux just to reduce lines in the component. The goal is not "component with no logic" — it's "component with no domain logic that shouldn't belong to the presentation layer" — and with no UI changed at all.

## 8. Acceptance Criteria for a Refactor

After each refactor, verify:

**Components**
- No unnecessary business rules.
- No duplicated calculations.
- No direct manipulation of complex Redux structures.
- No async operations that should be in async actions.
- No derivation logic that should be in selectors/formatters.
- JSX/markup/UI identical to the state before the refactor.

**Reducers**
- Synchronous.
- No external calls.
- No side effects.
- Clearly represent the domain they control.
- State shape unchanged.
- The `user` slice no longer exists — all of its content was migrated to the correct domain (mostly `player`).

**Selectors / Formatters**
- Centralize derived data.
- Hide Redux structure details.
- Avoid duplicating reading rules.
- Reusable when needed.
- Testable in isolation.

**Async Actions**
- Centralize async workflows.
- No orchestration logic scattered across components.
- Call the domain's service — no fabricated in-thunk responses.
- Screens with real async work to orchestrate (`LessonView`, `Quiz`, `Profile`, `DailyVerseStory`) have their initialization async action. `Dashboard` and `CreationMode` are excluded — no async work exists to centralize (§5).

**Services**
- Responsible for external communication.
- Split into `dev` (mock — the live implementation today) and `prod` (stub — no backend exists yet, no contract fabricated) for all six domains.
- Share the same contract/types between the two implementations.
- Know nothing about components.
- Don't manipulate UI directly.
- `geminiService.ts` and its `@google/genai` dependency no longer exist.

**Overall**
- No functionality broke, except the named Gemini exception (§0.2/§0.6).
- No domain type/data shape changed (`RootState` losing the `user` key is expected, not a violation — §0.3).
- No UI was altered or added.
- No test framework was introduced (§0.7).

## 9. Important Rules for Claude

During implementation:

- **Don't change the UI in any way** — no JSX, markup, styling, text, or layout, not even to "improve" it.
- **Don't change existing functional behavior.**
- **Don't change type shapes** (interfaces, types, return shapes of selectors/services/reducers).
- Don't do refactors unrelated to the objective.
- Don't rename files or structures unnecessarily.
- Don't create generic abstractions just in anticipation of future needs.
- Don't move every `useState` to Redux.
- Don't put async calls inside reducers.
- Don't put HTTP calls directly in reducers.
- Don't turn reducers into "services".
- Don't move purely visual logic to Redux.
- Prioritize reusing existing structures.
- Before creating a new reducer, check whether the rule belongs to an existing one.
- Before creating a new selector, check whether an equivalent one already exists.
- Before creating a new async action, check the existing ones — and create the 2 missing ones (`LessonView`, `Quiz`) following the corrected `initializePlayerProfilePage` pattern (§5). Do not create stub async actions for `Dashboard`/`CreationMode` — they have no async work to centralize.
- Fix the 3 existing async actions (`initializePlayerProfilePage`, `initializeAchievementsPage`, `initializeDailyVersePage`) to call their service instead of fabricating an in-thunk `Response`.
- Eliminate the `user` slice: migrate all of its content (state, reducers, selectors) to the correct domain — mostly `player`, since they represent the same domain — without leaving residue and without creating a new slice to replace it. `updatePlayer` is the one surviving generic setter; every rule-bearing action keeps its own name (§7).
- Delete `geminiService.ts`, the `@google/genai` dependency, and `GEMINI_API_KEY` env wiring (§0.6).
- Split all six services into `services/dev` (mock, the live implementation) and `services/prod` (stub, no fabricated contract), preserving the same interface between the two. Select between them with `import.meta.env.DEV`.
- Do not introduce a test framework, and do not add test files (§0.7).
- Run lint and typecheck after each significant group of changes.

## 10. Suggested Execution Order

```text
1. Analyze current architecture
        ↓
2. Inventory component logic (including the 4 without an async action — 2 turn out to need one)
        ↓
3. Map each rule to its domain
        ↓
4. Refactor selectors / extract formatters
        ↓
5. Refactor reducers/actions (including eliminating userSlice and migrating its content into player; wiring questions/trails into the store; collapsing rootSelector's RootState)
        ↓
6. Delete geminiService.ts / @google/genai / GEMINI_API_KEY; split remaining services into dev/prod (dev live, prod stub)
        ↓
7. Fix the 3 existing async actions to call their service; create the 2 missing ones (LessonView, Quiz)
        ↓
8. Refactor parent components
        ↓
9. Refactor child components
        ↓
10. Remove duplicated/obsolete code
        ↓
11. Run typecheck
        ↓
12. Run lint
        ↓
13. Review final architecture and confirm zero change in UI/types/behavior (except the named Gemini exception)
```

## 11. Commit Strategy

Prefer small, independent commits. Example:

```text
refactor: extract player business logic into selectors
refactor: wire questions and trails reducers into the store
refactor: collapse rootSelector's RootState into store/index.ts's RootState
refactor: migrate userSlice content into playerReducer and remove userSlice
chore: remove geminiService, @google/genai, and GEMINI_API_KEY wiring
refactor: split services into dev/prod implementations
refactor: fix initializePlayerProfilePage, initializeAchievementsPage, and initializeDailyVersePage to call their service
refactor: add initializeLessonViewPage async action
refactor: add initializeQuizPage async action
refactor: extract duplicated unlock-gating and answer-validation logic into shared helpers
refactor: simplify Profile components
refactor: simplify Quiz components
```

Avoid one giant commit containing the whole application.

## 12. Expected Result

```text
src/
│
├── asyncActions/
│   ├── initializeAchievementsPage.ts    (fixed: now calls achievementsService)
│   ├── initializeDailyVersePage.ts      (fixed: now calls dailyVerseService)
│   ├── initializeProfilePage.ts         (fixed: now calls playerService, dispatches updatePlayer)
│   ├── initializeLessonViewPage.ts      (new)
│   └── initializeQuizPage.ts            (new)
│   ⚠ no initializeDashboardPage / initializeCreationModePage — no async work exists to centralize (§5)
│
├── components/
│   ├── CreationMode/     (UI unchanged)
│   ├── DailyVerseStory/  (UI unchanged)
│   ├── Dashboard/        (UI unchanged)
│   ├── LessonView/       (UI unchanged)
│   ├── Profile/          (UI unchanged)
│   └── Quiz/             (UI unchanged)
│
├── services/
│   ├── dev/    (mocks — the only live implementation today, for all 6 domains)
│   └── prod/   (stubs — no backend contract exists yet, none fabricated)
│   ⚠ geminiService.ts and @google/genai no longer exist
│
└── store/
    ├── reducers/
    │   ├── achievementsReducer.ts
    │   ├── dailyVerseReducer.ts
    │   ├── playerReducer.ts   (absorbs everything that was userSlice; updatePlayer is the one generic setter)
    │   ├── questionsReducer.ts   (now wired into store/index.ts)
    │   └── trailsReducer.ts      (now wired into store/index.ts)
    │   ⚠ userSlice no longer exists
    │
    └── selectors/
        ├── achievementsSelectors.ts
        ├── dailyVerseSelector.ts
        ├── playerSelectors.ts
        ├── questionSelectors.ts
        └── trailsSelectors.ts
    ⚠ rootSelector.ts's RootState is gone — store/index.ts's RootState is the only one
```

Desired flow:

```text
                    ┌──────────────────┐
                    │    Component      │
                    │ UI / Interaction  │   ← UI 100% unchanged
                    └────────┬──────────┘
                             │
                    dispatch / selector
                             │
              ┌──────────────┴──────────────┐
              │                             │
              ▼                             ▼
      ┌───────────────┐             ┌───────────────┐
      │ Async Actions │             │   Selectors   │
      └───────┬───────┘             │  / Formatters │
              │                     └───────┬───────┘
              ▼                             │
       ┌─────────────┐                      │
       │  Services   │                      │
       │ dev / prod  │                      │
       └──────┬──────┘                      │
              │                             │
              ▼                             │
       External/Mock API                    │
              │                             │
              ▼                             │
       ┌─────────────┐                      │
       │   Reducer   │──────────────────────┘
       └──────┬──────┘
              │
              ▼
        Redux State (shape unchanged)
```

## 13. Final Rule

The main question throughout the refactor should be:

**"Does this logic belong to the UI, or does it belong to the domain?"**

- If it belongs to the UI → stays in the `Component`, untouched.
- If it represents a state transformation/derivation → `Selector` (or `Formatter/Helper` if it doesn't depend on `state`).
- If it represents a synchronous state change → `Reducer / Action`.
- If it represents an async workflow → `Async Action`.
- If it represents external communication → `Service` (`dev` or `prod`).

The final goal is not to reduce the number of lines in the components. The goal is to build an architecture where business rules are centralized, reusable, and testable independently of the UI — without breaking anything, without changing types, and without touching a single line of UI.