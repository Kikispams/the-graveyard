# Requirements — The Graveyard

**Hackathon:** Kiroween 2026 — Costume Contest category  
**Tagline:** Not everything you buried is dead.  
**Deadline:** December 4, 2026

---

## 1. Purpose

The Graveyard is a gamified productivity web application that helps users revive abandoned projects, forgotten goals and unfinished ambitions. The core metaphor is a gothic graveyard that gradually transforms into a living garden as the user makes progress. Every project begins as a tombstone and ends as a flourishing plant.

---

## 2. Functional Requirements

### 2.1 Project Burial (Create)

- REQ-01: User can bury a new project by entering:
  - Project name (required, max 80 chars)
  - Original motivation — why they started it (required, max 300 chars)
  - Reason for abandonment (required, max 300 chars)
  - Main obstacles they faced (required, max 300 chars)
  - Optional epitaph / closing note (max 160 chars)
- REQ-02: Submitting the form creates a tombstone in the graveyard and stores the project in local storage.
- REQ-03: Tombstone displays the project name and a short epitaph.

### 2.2 Resurrection (Recovery Planning)

- REQ-04: User can initiate a resurrection from any project in Buried stage. Projects already in Awakening or later cannot be resurrected again.
- REQ-05: The application generates a personalized, rule-based recovery plan using the entered motivation, obstacles and abandonment reason. Rules are deterministic and client-side only (no API calls).
- REQ-06: Recovery plan includes:
  - A re-framed motivation statement
  - Up to five recommended first steps (displayed as suggestions, not auto-created tasks)
  - An obstacle-mitigation tip for each listed obstacle (up to three obstacles categorised)
- REQ-06a: The five recovery-plan steps are **suggestions only**. They appear in the recovery plan display but are not automatically added to the task list.
- REQ-06b: A "Create these tasks" action is available in the ProjectPanel after a plan is confirmed. It bulk-creates the five suggested steps as tasks inside a new milestone named "Recovery Plan Steps". Each task can then be edited or deleted individually.
- REQ-07: User must review and confirm the plan before the project advances to Awakening stage.

### 2.3 Tasks and Milestones

- REQ-08: Each project has an editable task list (add, edit, delete, reorder).
- REQ-09: Tasks can be grouped into named milestones.
- REQ-10: Each task has: title, optional notes, due date and a done/undone toggle.
- REQ-10a: When a task is toggled **to** completed, `completedAt` is set to the current ISO timestamp. When toggled back to incomplete, `completedAt` is cleared to null.
- REQ-10b: `addTask` only accepts `title`, `notes` and `dueDate`. The hook always initialises `completed: false` and `completedAt: null` — callers cannot create a task in a pre-completed state.
- REQ-11: Milestone completion percentage is derived from its tasks; project completion percentage is derived from all tasks across all milestones.

### 2.4 Progress Stages

- REQ-12: Every project moves through exactly five stages in order:

| Stage | Trigger |
|---|---|
| **Buried** | Project just created |
| **Awakening** | Resurrection plan confirmed |
| **Resurrected** | ≥ 1 task completed |
| **Blooming** | ≥ 50 % of tasks completed |
| **Flourishing** | 100 % of tasks completed **and** the user has explicitly confirmed goal achievement |

- REQ-12a: When all tasks are complete, the ProjectPanel prompts the user with an "I have achieved my goal" confirmation button. Flourishing is only earned once the user confirms. This prevents accidental advancement and ensures the milestone is intentional.
- REQ-12b: `calculateStage()` returns `'flourishing'` only when `project.goalAchieved === true` and all tasks are complete. A project with 100 % task completion but `goalAchieved` unset or `false` remains at `'blooming'`.

- REQ-13: Stage regression is not allowed. The stored stage is a **high-water mark**: it only ever increases. Unchecking tasks, deleting tasks, or deleting milestones recalculates the earned stage but cannot lower the stored stage.
- REQ-14: Earned stage is recalculated automatically after every task toggle, task deletion, task addition, milestone deletion, and resurrection confirmation.
- REQ-14a: `calculateStage()` derives the earned stage from task completion data only — it never reads the stored `stage` field. The calling hook applies `max(storedStage, earnedStage)` to enforce the high-water mark.
- REQ-14b: A project's visual stage representation (tombstone appearance) is driven by the stored high-water-mark stage, not the current completion percentage. A Flourishing project whose tasks are later removed still displays the Flourishing visual.

### 2.5 Graveyard Visual

- REQ-15: The graveyard is a persistent, scrollable scene rendered with CSS and inline SVG.
- REQ-16: Tombstones represent Buried and Awakening projects.
- REQ-17: Resurrected projects show a cracked or tilted stone with a small sprout.
- REQ-18: Blooming projects show a flower or bush growing from the grave.
- REQ-19: Flourishing projects show a fully grown tree or large bloom — the grave is barely visible.
- REQ-20: The overall scene sky, ground color and vegetation density shift progressively as the aggregate completion of all projects rises: empty graveyard → moonlit garden.

### 2.6 Dashboard

- REQ-21: Dashboard displays:
  - Total projects by stage (counts + percentages)
  - Overall completion percentage across all projects
  - Number of tasks completed today
  - Longest active streak (days with at least one task completed)
  - A motivational quote cycling from a local bank of quotes

### 2.7 Demo and Sample Data

- REQ-22: First-time users (empty local storage) are offered a "Take the tour" prompt.
- REQ-23: Tour loads three sample projects at different stages so the user can see the visual range.
- REQ-24: Sample projects are clearly labeled and can be deleted individually.

### 2.8 Persistence

- REQ-25: All project data, tasks and settings are stored in `localStorage` under a namespaced key (`graveyard_v1`).
- REQ-26: Data is serialized as JSON and validated on load; corrupted data is discarded gracefully with a user-facing notice.
- REQ-27: User can export all data as a JSON file and import from a previously exported file.

### 2.9 Responsive Layout

- REQ-28: Fully usable on screens from 360 px wide (mobile) to 2560 px wide (large desktop).
- REQ-29: Graveyard scene adapts from a vertical single-column tombstone list on mobile to a wide scenic layout on desktop.
- REQ-30: Touch targets are at least 44 × 44 px on mobile.

---

## 3. Non-Functional Requirements

### 3.1 Performance

- NFR-01: Initial page load (dev build) renders interactive UI in under 2 seconds on a modern laptop.
- NFR-02: Local storage read/write operations complete synchronously without noticeable jank.

### 3.2 Accessibility

- NFR-03: All interactive elements are keyboard-navigable with visible focus indicators.
- NFR-04: Color is never the sole conveyor of meaning (stage icons and labels accompany color).
- NFR-05: Respects `prefers-reduced-motion`: all CSS animations and transitions are disabled or replaced with instant state changes when the user has reduced motion enabled.
- NFR-06: ARIA labels and roles applied to custom interactive components (tombstone cards, stage indicators, task checkboxes).
- NFR-07: Minimum contrast ratio 4.5 : 1 for normal text, 3 : 1 for large text, against all background variants.

### 3.3 Reliability

- NFR-08: Application functions fully offline after first load.
- NFR-09: No runtime errors on empty state, single project, or 50+ projects.

### 3.4 Code Quality

- NFR-10: TypeScript strict mode enabled.
- NFR-11: No `any` types except where unavoidable in JSON parsing boundaries (explicitly cast and validated).
- NFR-12: Components under 300 lines; shared logic extracted to hooks or utilities.
- NFR-13: Essential tests cover: storage serialization/deserialization, stage calculation, recovery plan generation and task completion percentage.

### 3.5 Streak

- NFR-16: The activity streak advances only when a task is toggled **to** `completed: true`. Unchecking a task does not reduce the streak.
- NFR-17: `lastActiveDate` stores the most recent calendar date (YYYY-MM-DD local time) on which any task was completed. If `lastActiveDate` is today the streak is not double-incremented (idempotent).

### 3.6 Licensing and Documentation

- NFR-14: MIT license file at root.
- NFR-15: README covers: project overview, local dev setup, build, test, data model and contribution notes.

---

## 5. Implementation Notes (Consistency Resolutions)

The following decisions were resolved during Phase 1–2 implementation review and are authoritative over any implicit reading of the requirements above.

| # | Topic | Resolution |
|---|---|---|
| CR-1 | Stage regression vs. task deletion/unchecking | `calculateStage()` returns the *earned* stage purely from task data. `useProjects` applies `advanceStage(stored, earned)` after every mutation — the stored stage is a floor that can only increase. |
| CR-2 | Awakening with zero tasks | Tasks are not required before resurrection. A project with a confirmed plan and zero tasks correctly sits at Awakening. The ProjectPanel prompts the user to add tasks. |
| CR-3 | `calculateStage` isolation | The function reads `project.recoveryPlan` and `project.milestones` only. It never reads `project.stage`. |
| CR-4 | `addTask` input scope | `addTask` accepts `Pick<Task, 'title' \| 'notes' \| 'dueDate'>` only. `completed` and `completedAt` are always initialised to `false` / `null` by the hook. |
| CR-5 | Streak on uncheck | Streak advances on `completed: true` toggle only. Unchecking has no effect on `streakData`. |
| CR-6 | Stage recalculation scope | `refreshStage()` runs after all project-mutating actions: `toggleTask`, `addTask`, `deleteTask`, `deleteMilestone`, `resurrectProject`, `updateProject`. |
| CR-7 | Flourishing gate | `calculateStage()` returns `'flourishing'` only when `project.goalAchieved === true` **and** all tasks are complete (REQ-12a, REQ-12b). When all tasks are done but `goalAchieved` is unset, the earned stage is `'blooming'`. The ProjectPanel surfaces an "I have achieved my goal" confirmation button in that state. This is intentional — it makes Flourishing a deliberate milestone rather than an automatic side-effect of task completion. |

---

## 4. Optional Audio Experience

### 4.1 Ambient and Interaction Sounds

- REQ-A1: All audio is **disabled by default**. The application is fully functional without sound.
- REQ-A2: Audio is enabled only after explicit user interaction (clicking the sound toggle button in the NavBar).
- REQ-A3: Sounds are generated procedurally using the native **Web Audio API** only. No external audio files, paid services or copyrighted assets.
- REQ-A4: Audio preferences (`enabled`, `volume`) are persisted in `localStorage` under the `graveyard_v1` key.
- REQ-A5: Ambient audio pauses when the browser tab becomes hidden (`visibilitychange` event) and resumes when visible again.
- REQ-A6: Audio degrades gracefully in browsers without Web Audio API support — no errors, no broken UI.

### 4.2 Sound Inventory

| Trigger | Sound description |
|---|---|
| App load / enter graveyard | Soft wind tone, distant low owl hum |
| Bury a project | Low earth thud, brief resonant tone |
| Select a tombstone | Subtle mystical chime (pentatonic) |
| Confirm resurrection | Low magical hum, rising tone |
| Task completed | Soft satisfying chime |
| Stage: Resurrected | Rising ethereal arpeggio |
| Stage: Blooming | Gentle sparkle cluster |
| Stage: Flourishing | Peaceful uplifting chord |

### 4.3 Ambient Soundscape Progression

- REQ-A7: The ambient soundscape gradually shifts from dark/melancholic to peaceful/hopeful as overall garden progress increases (0 % → dark wind; 50 % → neutral hum; 100 % → gentle birdsong tones).
- REQ-A8: Transitions between ambient states are smooth (crossfade), not abrupt.

### 4.4 Audio Controls

- REQ-A9: A themed sound toggle button (🔇/🔊) appears in the NavBar. It includes an `aria-label` and is keyboard-accessible.
- REQ-A10: A volume slider (0–100) is accessible from the Dashboard panel. It is `aria-label`-ed as "Volume".
- REQ-A11: Sound effects do not overlap — a cooldown of at least 300 ms between identical effects prevents repetition.

### 4.5 Acceptance Criteria

- AC-A1: Sound toggle turns audio on/off; preference survives page reload.
- AC-A2: No audio errors appear in the console when audio is disabled.
- AC-A3: All interaction sounds play within 50 ms of the triggering action.
- AC-A4: Ambient audio pauses within one second of the tab being hidden.
- AC-A5: Application passes all existing automated tests with and without audio enabled.

---

## 5. Out of Scope

- Backend, database, authentication or user accounts.
- AI or paid API calls (recovery plans are rule-based only).
- Real-time collaboration.
- Push notifications.
- Native mobile app.
- Internationalization (English only for MVP).
