# Implementation Tasks — The Graveyard

Each task is self-contained and sequenced so that later tasks depend only on completed earlier tasks. Estimated sizes: S = < 1 hour · M = 1–3 hours · L = 3–6 hours.

---

## Phase 1 — Project Scaffold

### TASK-01 · Initialize Vite + React + TypeScript project `[S]`
- Run `npm create vite@latest . -- --template react-ts` in the workspace root.
- Install dependencies: `nanoid`, `vitest`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `@vitejs/plugin-react`.
- Configure `vite.config.ts` with the React plugin and a test block pointing at `tests/`.
- Configure `tsconfig.json` with `strict: true`.
- Remove Vite boilerplate (default CSS, App content, counter component).
- Verify `npm run dev` starts without errors.

### TASK-02 · Add Google Fonts and CSS custom properties `[S]`
- Add `<link>` tags for Cinzel Decorative, Cinzel, Inter and IM Fell English in `index.html`.
- In `src/index.css`, define all color tokens, typography scale, spacing scale and transition tokens from the design document.
- Add `@media (prefers-reduced-motion: reduce)` block that sets all `--duration-*` tokens to `0.001ms`.
- Establish base body styles: background `--color-void`, color `--color-moon`, font Inter.

### TASK-03 · Define TypeScript types `[S]`
- Create `src/types/index.ts` with all interfaces from the data model: `Stage`, `Project`, `Milestone`, `Task`, `RecoveryPlan`, `AppState`.
- Export every type. No implementation logic in this file.

### TASK-04 · Implement storage utilities `[S]`
- Create `src/utils/storage.ts` with:
  - `loadState(): AppState | null` — reads and validates `graveyard_v1` from localStorage.
  - `saveState(state: AppState): void` — serializes and writes.
  - `exportJSON(state: AppState): void` — triggers a file download.
  - `importJSON(file: File): Promise<AppState>` — reads and validates.
- Create `src/utils/id.ts` wrapping nanoid for consistent ID generation.

### TASK-05 · Implement stage engine `[S]`
- Create `src/engine/stageEngine.ts` with:
  - `calculateStage(project: Project): Stage` — pure function deriving stage from task completion and goal confirmation.
  - `getCompletionPercentage(project: Project): number` — 0–100.
  - `getMilestonePercentage(milestone: Milestone): number`.
- No side effects; all functions are pure and exported.

---

## Phase 2 — Core Hooks and State

### TASK-06 · Implement `useLocalStorage` hook `[S]`
- Create `src/hooks/useLocalStorage.ts`.
- Generic hook: `useLocalStorage<T>(key, defaultValue)` returning `[value, setValue]`.
- Syncs with `localStorage` on every set; initializes from storage on mount.

### TASK-07 · Implement `useProjects` hook `[M]`
- Create `src/hooks/useProjects.ts`.
- Manages the full `AppState` through `useLocalStorage`.
- Exports actions:
  - `buryProject(input: BuryInput): Project`
  - `resurrectProject(id: string, plan: RecoveryPlan): void`
  - `updateProject(id: string, patch: Partial<Project>): void`
  - `deleteProject(id: string): void`
  - `addMilestone(projectId: string, title: string): void`
  - `updateMilestone(projectId: string, milestoneId: string, patch): void`
  - `deleteMilestone(projectId: string, milestoneId: string): void`
  - `addTask(projectId: string, milestoneId: string, task: Omit<Task, 'id'>): void`
  - `toggleTask(projectId: string, milestoneId: string, taskId: string): void`
  - `updateTask(projectId: string, milestoneId: string, taskId: string, patch): void`
  - `deleteTask(projectId: string, milestoneId: string, taskId: string): void`
  - `loadSampleProjects(): void`
  - `clearSampleProjects(): void`
- Automatically recalculates stage after every task toggle.

### TASK-08 · Implement `useStreak` hook `[S]`
- Create `src/hooks/useStreak.ts`.
- Reads streak data from `AppState.streakData`.
- Updates `currentStreak` and `longestStreak` based on `lastActiveDate` and today's date.
- Called when any task is toggled to `completed`.

### TASK-09 · Implement recovery engine `[M]`
- Create `src/engine/recoveryEngine.ts`.
- Implement obstacle categorization via keyword matching against the category map from the design document.
- Implement `generateRecoveryPlan(project: BuryInput): RecoveryPlan`.
- Templates for each category stored as plain string arrays in the same file.
- Starter task generation based on project name + detected categories.
- Pure function, no external dependencies.

---

## Phase 3 — Scene and Visual Components

### TASK-10 · Build `TombstoneSVG` component `[L]`
- Create `src/components/scene/TombstoneSVG.tsx`.
- Accepts `stage: Stage` prop and renders the appropriate inline SVG variant.
- **Stage prop is the stored high-water-mark `project.stage`, not a computed value.** This ensures visual state never regresses when tasks are unchecked or deleted.
- Five distinct SVG illustrations: Buried, Awakening, Resurrected, Blooming, Flourishing.
- Each SVG uses CSS variables for colors so they respond to theme shifts.
- Include CSS keyframe animations for: glowing rune (Awakening), leaf sway (Resurrected+), petal drift (Blooming), bird movement (Flourishing).
- All animations gated behind `prefers-reduced-motion`.

### TASK-11 · Build `SkyLayer` component `[M]`
- Create `src/components/scene/SkyLayer.tsx`.
- Renders an SVG sky with:
  - Moon (circle + subtle glow filter).
  - 20–30 CSS-animated stars (twinkling opacity).
  - Two cloud shapes drifting slowly.
- Accepts `progress: number` (0–100) prop and interpolates sky gradient from deep void to soft indigo/blue.

### TASK-12 · Build `MistLayer` component `[S]`
- Create `src/components/scene/MistLayer.tsx`.
- Two to three semi-transparent SVG `<ellipse>` or `<rect>` ribbon shapes.
- CSS animation: horizontal translation loop (left ↔ right) at different speeds.
- Opacity fades as overall progress increases (more light = less mist).

### TASK-13 · Build `EarthLayer` component `[M]`
- Create `src/components/scene/EarthLayer.tsx`.
- Renders an SVG ground strip with:
  - Soil texture (subtle pattern or gradient).
  - Two to three lantern SVGs with flickering CSS animation.
  - Decorative dead grass tufts that gradually become green as progress rises.
- Accepts `progress: number` prop.

### TASK-14 · Build `TombstoneCard` component `[M]`
- Create `src/components/scene/TombstoneCard.tsx`.
- Accepts a `Project` prop.
- Renders `TombstoneSVG` for the project's current stage.
- Displays project name in Cinzel Decorative below the stone.
- Displays epitaph in IM Fell English.
- Shows a small stage badge icon.
- Clickable: calls `onSelect(project.id)`.
- CSS: slight random rotation (seeded from project id), hover lift effect.
- `role="button"`, `aria-label`, keyboard activatable.

### TASK-15 · Build `GraveyardScene` component `[M]`
- Create `src/components/scene/GraveyardScene.tsx`.
- Composes `SkyLayer`, `MistLayer`, `EarthLayer`.
- Renders a grid/cluster of `TombstoneCard` components from project list.
- Calculates overall progress (average completion) and passes to child layers.
- Handles empty state (no projects: single ornate empty grave with "No souls resting here yet" text).
- Passes `onSelectProject` callback down to cards.

---

## Phase 4 — Modals and Forms

### TASK-16 · Build `BuryModal` component `[M]`
- Create `src/components/modals/BuryModal.tsx`.
- Controlled modal with the five fields from the design: name, motivation, abandonment reason, obstacles, epitaph.
- Full client-side validation with inline error messages.
- On submit: calls `buryProject`, closes modal, shows toast.
- Focus trap, `role="dialog"`, `aria-labelledby`.
- Visible gothic card styling per design.

### TASK-17 · Build `ConfirmDialog` component `[S]`
- Create `src/components/modals/ConfirmDialog.tsx`.
- Generic reusable dialog accepting `title`, `message`, `onConfirm`, `onCancel` props.
- Two buttons: cancel (secondary style) and confirm (crimson destructive style).
- Focus trap, keyboard escape to cancel.

---

## Phase 5 — Panels

### TASK-18 · Build `RecoveryPlan` component `[S]`
- Create `src/components/panels/RecoveryPlan.tsx`.
- Accepts `plan: RecoveryPlan` prop.
- Collapsible section with:
  - Re-framed motivation (highlighted quote block).
  - Numbered list of steps.
  - Obstacle + tip pairs.
- Styled with gothic card border and lantern-gold accents.

### TASK-19 · Build `TaskItem` component `[S]`
- Create `src/components/tasks/TaskItem.tsx`.
- Displays task title, optional notes, optional due date.
- Native checkbox (`<input type="checkbox">`) with animated strikethrough on completion.
- Inline edit mode (click title to edit in-place).
- Delete button (opens `ConfirmDialog`).
- Due date shown in red if past due and not completed.

### TASK-20 · Build `MilestoneSection` component `[M]`
- Create `src/components/tasks/MilestoneSection.tsx`.
- Collapsible milestone section.
- Header: title (editable), completion percentage, expand/collapse toggle.
- Lists `TaskItem` components.
- "Add task" inline input at the bottom.
- Delete milestone button (requires confirm if any tasks exist).

### TASK-21 · Build `ProjectPanel` component `[L]`
- Create `src/components/panels/ProjectPanel.tsx`.
- Slide-in panel (right on desktop, bottom sheet on mobile).
- Sections: stage badge, project name, epitaph, motivation, recovery plan (if exists), milestones, action buttons.
- "Resurrect" button: runs recovery engine, shows plan in a preview step, then calls `resurrectProject` on confirmation. Only visible for projects in Buried stage.
- **"Create these tasks" button** (REQ-06b): appears inside the RecoveryPlan section when a plan exists and no milestone named "Recovery Plan Steps" already exists. On click, calls `addMilestone` with title "Recovery Plan Steps" then `addTask` for each of the five plan steps. Button is hidden once the milestone exists.
- "Delete" button: `ConfirmDialog` confirmation.
- "Add milestone" inline trigger.
- `StageBar` at top showing all five stages; driven by `project.stage` (stored high-water mark), not completion percentage.
- Close button returns focus to triggering tombstone card.

### TASK-22 · Build `DashboardPanel` component `[M]`
- Create `src/components/panels/DashboardPanel.tsx`.
- Slide-in panel from the left.
- Stage count grid, overall progress bar, tasks-today count, streak display.
- Cycling motivational quote (changes every 10 seconds, animated crossfade).
- Export and import buttons with file input for import.
- "Clear all data" button with confirm dialog.

---

## Phase 6 — Navigation and App Shell

### TASK-23 · Build `StageBar`, `ProgressRing`, `ToastNotification` UI components `[S]`
- `StageBar`: horizontal five-step indicator; completed steps filled, current step pulsing.
- `ProgressRing`: SVG circle with stroke-dasharray completion arc.
- `ToastNotification`: fixed bottom-right stack of dismissable toasts; auto-dismiss after 4 seconds.

### TASK-24 · Build `NavBar` component `[S]`
- Create `src/components/ui/NavBar.tsx`.
- Left: skull/lantern icon + "The Graveyard" in Cinzel Decorative.
- Right: "Dashboard" icon button, "+ Bury a Project" primary button.
- Semi-transparent with backdrop blur, sticky top.
- Mobile: condenses to icon-only buttons with aria-labels.

### TASK-25 · Build `EmptyState` component `[S]`
- Create `src/components/ui/EmptyState.tsx`.
- Shown when no projects exist.
- Centered card with an ornate tombstone illustration (reused SVG), flavor text, and two buttons: "Bury your first project" and "Take the demo tour".
- Tour button calls `loadSampleProjects()`.

### TASK-26 · Wire up `App.tsx` `[M]`
- Import all panels, modals and scene.
- State: `selectedProjectId`, `burialModalOpen`, `dashboardOpen`.
- Render `NavBar`, `GraveyardScene`, `ProjectPanel`, `DashboardPanel`, `BuryModal`, `ToastNotification`.
- Pass all callbacks through context or props.
- Handle first-run detection and show `EmptyState` inside `GraveyardScene` when empty.

---

## Phase 7 — Sample Data and Quotes

### TASK-27 · Create sample projects and quotes `[S]`
- Create `src/data/sampleProjects.ts` with three projects:
  1. "Learn the Guitar" — stage Blooming, partial tasks.
  2. "Write a Novel" — stage Awakening, recovery plan generated, no tasks started.
  3. "Build a Personal Website" — stage Resurrected, some tasks done.
- Create `src/data/quotes.ts` with 20 gothic/motivational quotes.

---

## Phase 8 — Tests

### TASK-28 · Write storage tests `[S]`
- `tests/storage.test.ts`
- Test: `loadState` returns null for empty storage.
- Test: `saveState` then `loadState` round-trips correctly.
- Test: corrupted JSON returns null without throwing.

### TASK-29 · Write stage engine tests `[S]`
- `tests/stageEngine.test.ts`
- Test: project with no tasks stays Buried after plan confirmation (Awakening).
- Test: 1 task completed → Resurrected.
- Test: 50 % completed → Blooming.
- Test: 100 % completed without goal confirmation → Blooming.
- Test: 100 % completed with `goalAchieved: true` → Flourishing.
- Test: `getCompletionPercentage` returns 0 for no tasks.

### TASK-30 · Write recovery engine tests `[S]`
- `tests/recoveryEngine.test.ts`
- Test: obstacle text containing "busy" triggers time-category mitigation.
- Test: plan always contains exactly 5 steps.
- Test: `reframedMotivation` is non-empty.
- Test: each mitigation has a non-empty tip.

### TASK-31 · Write task completion tests `[S]`
- `tests/taskCompletion.test.ts`
- Test: toggling task sets `completed` and `completedAt`.
- Test: toggling back clears `completedAt`.
- Test: `getMilestonePercentage` with 2 of 4 tasks done → 50 %.

---

## Phase 9 — Polish and Documentation

### TASK-32 · Responsive layout and mobile polish `[M]`
- Audit all components at 360 px, 768 px and 1440 px widths.
- Fix touch targets, font sizes, panel sizing and scene layout.
- Ensure panels work as bottom sheets on mobile.
- Test keyboard navigation flow end-to-end.

### TASK-33 · Accessibility audit `[S]`
- Verify all items on the accessibility checklist from the design document.
- Fix any missing `aria-label`, focus trap, or contrast issues found.
- Confirm `prefers-reduced-motion` path works correctly.

### TASK-34 · Write README `[S]`
- Sections: project overview, screenshots placeholder, features list, local dev setup, build, test, data model summary, hackathon context, contribution notes, license.

### TASK-35 · Add MIT LICENSE file `[S]`
- Standard MIT license text, year 2026, author "The Graveyard Contributors".

### TASK-36 · Final integration smoke test `[S]`
- Manually verify full user journey: bury → resurrect → add tasks → complete tasks → reach Flourishing.
- Verify sample tour loads and clears.
- Verify export/import round-trip.
- Verify reduced-motion mode.
- Verify no console errors on first run.

---

## Dependency Order Summary

```
Phase 1 (01–05) → Phase 2 (06–09) → Phase 3 (10–15) → Phase 4 (16–17)
     ↓                                                       ↓
Phase 7 (27)                                          Phase 5 (18–22)
                                                            ↓
                                                      Phase 6 (23–26)
                                                            ↓
                                                      Phase 8 (28–31)
                                                            ↓
                                                      Phase 9 (32–36)
```

Phases 1–2 must be fully complete before any component work begins. Phase 7 (sample data) can be done any time after Phase 2. Tests (Phase 8) are written after the code they test exists.

---

## Dependency and Build Notes (updated after Phase 1–2)

### Installed versions (zero reported vulnerabilities)

| Package | Version | Notes |
|---|---|---|
| `vite` | 6.4.6 | Upgraded from 5.x to fix esbuild moderate CVE |
| `vitest` | 4.1.12 | Upgraded from 2.x; fixes tinypool RCE CVEs and @vitest/mocker path traversal |
| `@vitejs/plugin-react` | 4.7.0 | Last v4; supports vite 4–7 |
| `@rollup/wasm-node` | 4.69.3 | Installed as devDependency; available as WASM fallback if needed |
| `typescript` | 5.x | Strict mode enabled |

### npm install flag

A `.npmrc` file at the project root contains `legacy-peer-deps=true`. This is required because vitest 4.x's optional `@vitest/browser` peer chain triggers an npm 10.9.x arborist bug (null pointer in recursive peer resolution). The flag does not change which packages are installed; it only skips the recursive optional peer check that crashes the resolver.

### Production build

`npm.cmd run build` runs `tsc -b && vite build` and produces a complete `dist/` bundle. This was confirmed working after the upgrade to vite 6.4.6 (which resolved the native rollup binary issue present in vite 5.x on this machine).

**If the production build is ever blocked on a Windows machine with Smart App Control enabled:** run the build in a Linux CI environment (GitHub Actions, Netlify, Vercel etc.) — all of which bypass the Windows-specific `.node` binary restriction entirely. The dev server (`npm.cmd run dev`) is unaffected and works on any machine.
