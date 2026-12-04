# Design — The Graveyard

---

## 1. Design Philosophy

The UI is a gothic fantasy world, not a productivity dashboard. Every screen is a continuation of the graveyard metaphor. Data is secondary to atmosphere; the garden transformation is the reward. The interface should feel like opening an old iron gate at night — unsettling at first, then strangely beautiful.

---

## 2. Visual Language

### 2.1 Color Palette

| Token | Hex | Usage |
|---|---|---|
| `--color-void` | `#0a0b0f` | Deep background, sky at max desolation |
| `--color-night` | `#111827` | Panel backgrounds, card bases |
| `--color-dusk` | `#1f2937` | Secondary surfaces, tombstone shadow |
| `--color-mist` | `#374151` | Mist layer, disabled states |
| `--color-stone` | `#6b7280` | Tombstone color, placeholder text |
| `--color-moon` | `#e5e7eb` | Primary text, moonlit surfaces |
| `--color-specter` | `#f9fafb` | High-emphasis text, headings |
| `--color-moss` | `#166534` | Early growth, sprout color |
| `--color-ivy` | `#15803d` | Resurrected stage vegetation |
| `--color-bloom` | `#86efac` | Blooming stage, success accents |
| `--color-flourish` | `#bbf7d0` | Flourishing stage, garden glow |
| `--color-lantern` | `#fbbf24` | Lantern glow, CTA highlights |
| `--color-ember` | `#f97316` | Warning, obstacle indicators |
| `--color-grave` | `#78350f` | Dirt / earth tones |
| `--color-crimson` | `#dc2626` | Destructive actions, errors |

The scene background color and vegetation accent colors shift dynamically based on overall garden progress (CSS custom properties updated via JS).

### 2.2 Typography

- **Display / Heading:** `"Cinzel Decorative"` (Google Fonts) — gothic serif for tombstone names, page titles.
- **Subheadings:** `"Cinzel"` — lighter weight for section headers.
- **Body / UI:** `"Inter"` — clean sans-serif for all functional text, labels, tasks.
- **Epitaphs / Quotes:** `"IM Fell English"` — italic serif for atmospheric flavor text.

Fallback chain for each: system serif / system sans-serif.

Font sizes follow a modular scale (base 16 px, ratio 1.25):
`xs: 0.64rem` · `sm: 0.8rem` · `base: 1rem` · `md: 1.25rem` · `lg: 1.563rem` · `xl: 1.953rem` · `2xl: 2.441rem` · `3xl: 3.052rem`

### 2.3 Spacing

8-point grid throughout. Major layout gaps: 8, 16, 24, 32, 48, 64, 96 px.

### 2.4 Motion

| Element | Animation | Duration | Easing |
|---|---|---|---|
| Mist layers | Horizontal drift, looping | 30–60 s | `linear` |
| Lantern flicker | Opacity pulse, looping | 2–4 s | `ease-in-out` |
| Tombstone appear | Scale + fade in from below | 500 ms | `cubic-bezier(0.34,1.56,0.64,1)` |
| Stage upgrade | Radial shimmer + leaf burst | 800 ms | `ease-out` |
| Garden progress | Sky + ground color crossfade | 2 s | `ease-in-out` |
| Modal open/close | Scale 0.95→1 + fade | 200 ms | `ease-out` |
| Task checkbox | Strikethrough + slight fade | 300 ms | `ease` |

All animations wrapped in `@media (prefers-reduced-motion: reduce)` overrides that collapse duration to `0.001ms`.

---

## 3. Layout Architecture

### 3.1 Top-Level Layout

```
┌──────────────────────────────────────────────────────┐
│  NAV BAR  [🪦 The Graveyard]  [Dashboard] [+ Bury]   │
├──────────────────────────────────────────────────────┤
│                                                      │
│              GRAVEYARD SCENE (main)                  │
│   sky / moon / mist / tombstones / garden             │
│                                                      │
├──────────────────────────────────────────────────────┤
│  FOOTER  — tagline + export/import + MIT notice      │
└──────────────────────────────────────────────────────┘
```

The graveyard scene is the primary view. Dashboard and project detail open as overlay panels (slide in from right on desktop, full-screen modal on mobile).

### 3.2 Graveyard Scene

```
 ┌──────────── sky layer ────────────┐
 │   moon  ·  stars  ·  clouds       │
 ├────────── mist layer ─────────────┤
 │   (animated SVG ribbons)          │
 ├──────── tombstone grid ───────────┤
 │  [stone] [stone] [tree] [stone]   │
 │  [bloom] [stone] [stone]          │
 ├──────────── earth layer ──────────┤
 │   ground texture, lanterns        │
 └───────────────────────────────────┘
```

Tombstones are absolutely positioned in a responsive grid that feels organic rather than uniform (slight random y-offset within a band, random slight rotation ±3°). On mobile, they stack in a single column.

### 3.3 Project Detail Panel

Slides in from the right (desktop) or rises from the bottom (mobile).

```
┌──── Project Detail ─────────────────┐
│  [Stage badge]  Project Name        │
│  Epitaph (italic)                   │
│  ─────────────────────────────────  │
│  MOTIVATION                         │
│  ─────────────────────────────────  │
│  RECOVERY PLAN  (collapsible)       │
│    Re-framed motivation             │
│    1. Step one (suggestion)         │
│    2. Step two (suggestion)         │
│    …                                │
│    [+ Create these tasks]           │  ← bulk-creates 5 tasks in a
│                                     │    new "Recovery Plan Steps"
│  ─────────────────────────────────  │    milestone; hidden once done
│  MILESTONES & TASKS                 │
│    ● Milestone 1  (60%)             │
│      ☐ Task A                       │
│      ☑ Task B                       │
│    + Add milestone                  │
│  ─────────────────────────────────  │
│  [Resurrect]  [Delete]              │
└─────────────────────────────────────┘
```

**"Create these tasks" behaviour:**
- Visible only when a recovery plan exists and no milestone named "Recovery Plan Steps" already exists on the project.
- Creates a new milestone titled "Recovery Plan Steps" containing one task per recovery plan step, all uncompleted.
- Once created, the button is hidden (idempotent — repeated clicks do nothing because the milestone already exists).

### 3.4 Dashboard Panel

```
┌──── Dashboard ──────────────────────┐
│  🌑 Buried   3    🌱 Awakening  1   │
│  🌿 Resurrected 2  🌸 Blooming  1   │
│  🌳 Flourishing 1                   │
│                                     │
│  Overall Progress  ████████░░  78%  │
│  Tasks done today  5                │
│  Longest streak    12 days          │
│                                     │
│  "Quote of the grave"               │
└─────────────────────────────────────┘
```

### 3.5 Bury a Project — Modal Form

Full-screen centered modal with gothic card frame.

```
┌──── Bury a Project ─────────────────┐
│                                     │
│  ✦  What shall rest here?           │
│     [ Project Name ____________ ]   │
│                                     │
│  ✦  Why did you begin?              │
│     [ Motivation ______________ ]   │
│                                     │
│  ✦  Why did it fall silent?         │
│     [ Reason for abandonment ___ ]  │
│                                     │
│  ✦  What stood in your way?         │
│     [ Obstacles ________________ ]  │
│                                     │
│  ✦  Epitaph (optional)              │
│     [ __________________________ ]  │
│                                     │
│  [ Cancel ]        [ Lay to Rest ]  │
└─────────────────────────────────────┘
```

---

## 4. Component Inventory

| Component | Responsibility |
|---|---|
| `App` | Root router, theme provider, global state context |
| `GraveyardScene` | Scenic background layers + tombstone grid |
| `SkyLayer` | Animated moon, stars, sky gradient |
| `MistLayer` | CSS-animated mist ribbons (SVG) |
| `EarthLayer` | Ground, lanterns, decorative flora |
| `TombstoneCard` | Per-project visual unit; switches SVG variant by stage |
| `TombstoneSVG` | SVG illustrations for each of the five stages |
| `NavBar` | Top navigation, action buttons |
| `BuryModal` | Controlled form for creating a project |
| `ProjectPanel` | Slide-in detail view with tasks and recovery plan |
| `RecoveryPlan` | Collapsible display of generated plan |
| `MilestoneSection` | Milestone header + task list |
| `TaskItem` | Single task row with checkbox, edit, delete |
| `DashboardPanel` | Stats and quotes overlay |
| `StageBar` | Horizontal stage progress indicator inside detail panel |
| `ProgressRing` | SVG ring showing completion % |
| `ToastNotification` | Ephemeral success/error messages |
| `ConfirmDialog` | Generic destructive-action confirmation |
| `EmptyState` | First-run prompt with demo offer |

---

## 5. Stage Visual Variants

Each stage has a distinct `TombstoneSVG` variant built from inline SVG.

**Important:** The SVG variant is driven by `project.stage` (the stored high-water-mark stage), **not** by the current completion percentage. A project that reached Flourishing and then had all its tasks deleted still renders the Flourishing tree. This is intentional — it preserves the earned visual reward and prevents jarring visual regression.

| Stage | Visual Description |
|---|---|
| **Buried** | Standard upright gothic stone, cracked, moss at base, no vegetation |
| **Awakening** | Same stone, glowing rune etched, soil disturbed, tiny seedling |
| **Resurrected** | Tilted stone, cracked open, vine crawling up, small flowers |
| **Blooming** | Stone mostly obscured by lush bush, colorful flowers, butterflies |
| **Flourishing** | Stone barely visible at root of a full tree, birds, sun rays — reached only after explicit goal confirmation |

Each variant is a self-contained `<svg>` with CSS class-based animation hooks.

---

## 6. Stage Engine Design

### 6.1 Earned vs. Stored Stage

The stage system has two distinct concepts that must stay separate:

| Concept | Where it lives | What drives it |
|---|---|---|
| **Earned stage** | Return value of `calculateStage(project)` | Task completion percentage + plan presence + explicit goal confirmation |
| **Stored stage** | `project.stage` field in localStorage | High-water mark; only ever increases |

`calculateStage()` is a pure function that **ignores** `project.stage`. It returns the stage the project has earned at this moment.

`advanceStage(stored, earned)` returns `max(stored, earned)` by stage order. `useProjects` calls this after every mutation and writes the result back to `project.stage`.

The tombstone SVG variant is always driven by `project.stage` (stored), never by `getCompletionPercentage()`. Completion percentage is used only for the progress ring, milestone bars, and dashboard stats.

**Flourishing gate:** `calculateStage()` returns `'flourishing'` only when `project.goalAchieved === true` and all tasks are complete. A project whose tasks are all ticked but whose goal has not been confirmed earns `'blooming'`. The ProjectPanel surfaces a confirmation button ("I have achieved my goal") when that condition is met. Once confirmed, `updateProject` sets `goalAchieved: true` and `refreshStage` advances the stored stage to Flourishing permanently.

### 6.2 Rule-Based Recovery Plan Engine

The engine runs entirely in the browser. It maps user inputs to templated outputs using a scoring system:

### 6.2 Obstacle Categories (keyword matching)

| Category | Sample keywords |
|---|---|
| `time` | "busy", "no time", "schedule", "work", "overwhelmed" |
| `motivation` | "bored", "lost interest", "not excited", "forgot why" |
| `complexity` | "hard", "difficult", "complicated", "don't know how" |
| `resources` | "money", "tools", "equipment", "budget" |
| `fear` | "scared", "failure", "judge", "embarrassed", "imposter" |
| `scope` | "too big", "too much", "where to start", "overwhelming" |

### 6.3 Plan Templates

Each obstacle category maps to a mitigation template. The engine:
1. Parses the obstacle text, categorizes each obstacle.
2. Selects up to three mitigation snippets.
3. Derives a re-framed motivation by extracting the core noun phrase from the original motivation and wrapping it in an encouraging template.
4. Generates five starter tasks based on the project name and detected obstacles (e.g., for `complexity`: "Research one tutorial on [name]", "Build the smallest possible version", etc.).

Templates are stored as a static TypeScript module with no external dependencies.

---

## 7. Data Model

```typescript
// Stored in localStorage key: "graveyard_v1"

type Stage = "buried" | "awakening" | "resurrected" | "blooming" | "flourishing";

interface Project {
  id: string;               // nanoid, 10 chars
  name: string;
  motivation: string;
  abandonmentReason: string;
  obstacles: string;
  epitaph: string;
  /**
   * High-water-mark stage. Stored separately from the earned/computed
   * stage so that unchecking or deleting tasks never causes visual
   * regression. calculateStage() derives the earned stage from task
   * data only; useProjects applies advanceStage(stored, earned) so
   * this field can only increase.
   */
  stage: Stage;
  createdAt: string;        // ISO 8601
  updatedAt: string;
  milestones: Milestone[];
  recoveryPlan: RecoveryPlan | null;
  isSample: boolean;
  position: { x: number; y: number };  // relative % for scene layout
}

interface Milestone {
  id: string;
  title: string;
  tasks: Task[];
  createdAt: string;
}

interface Task {
  id: string;
  title: string;
  notes: string;
  dueDate: string | null;
  completed: boolean;
  /**
   * Set to ISO 8601 timestamp when completed toggled to true.
   * Cleared to null when toggled back to false.
   * Never set at task creation (addTask always writes false/null).
   */
  completedAt: string | null;
}

interface RecoveryPlan {
  reframedMotivation: string;
  /** Five suggested first steps — displayed as suggestions, not auto-created tasks. */
  steps: string[];
  mitigations: { obstacle: string; tip: string }[];
  generatedAt: string;      // ISO 8601
}

interface AppState {
  projects: Project[];
  settings: {
    tourComplete: boolean;
    lastExport: string | null;
  };
  streakData: {
    /** Local date YYYY-MM-DD of the last day any task was completed. */
    lastActiveDate: string | null;
    longestStreak: number;
    /** Only advances on completed: true toggles; never decreases. */
    currentStreak: number;
  };
}
```

---

## 8. File Structure

```
the-graveyard/
├── .kiro/
│   ├── specs/
│   │   ├── requirements.md
│   │   ├── design.md
│   │   └── tasks.md
│   └── steering/           # preserved as-is
├── public/
│   └── favicon.svg
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css           # global styles, CSS custom properties, fonts
│   ├── components/
│   │   ├── scene/
│   │   │   ├── GraveyardScene.tsx
│   │   │   ├── SkyLayer.tsx
│   │   │   ├── MistLayer.tsx
│   │   │   ├── EarthLayer.tsx
│   │   │   ├── TombstoneCard.tsx
│   │   │   └── TombstoneSVG.tsx
│   │   ├── panels/
│   │   │   ├── ProjectPanel.tsx
│   │   │   ├── DashboardPanel.tsx
│   │   │   └── RecoveryPlan.tsx
│   │   ├── tasks/
│   │   │   ├── MilestoneSection.tsx
│   │   │   └── TaskItem.tsx
│   │   ├── modals/
│   │   │   ├── BuryModal.tsx
│   │   │   └── ConfirmDialog.tsx
│   │   └── ui/
│   │       ├── NavBar.tsx
│   │       ├── StageBar.tsx
│   │       ├── ProgressRing.tsx
│   │       ├── ToastNotification.tsx
│   │       └── EmptyState.tsx
│   ├── hooks/
│   │   ├── useProjects.ts
│   │   ├── useLocalStorage.ts
│   │   └── useStreak.ts
│   ├── engine/
│   │   ├── recoveryEngine.ts
│   │   └── stageEngine.ts
│   ├── data/
│   │   ├── sampleProjects.ts
│   │   └── quotes.ts
│   ├── types/
│   │   └── index.ts
│   └── utils/
│       ├── id.ts
│       └── storage.ts
├── tests/
│   ├── recoveryEngine.test.ts
│   ├── stageEngine.test.ts
│   ├── storage.test.ts
│   └── taskCompletion.test.ts
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tsconfig.node.json
├── package.json
├── LICENSE
└── README.md
```

---

## 9. Accessibility Checklist

- [ ] Skip-to-content link at top of page
- [ ] All modals trap focus and return focus on close
- [ ] `role="dialog"` and `aria-labelledby` on modals
- [ ] Tombstone cards have `role="button"` and `aria-label` with project name and stage
- [ ] Task checkboxes use native `<input type="checkbox">` with associated `<label>`
- [ ] Stage badges use `aria-label` ("Stage: Blooming")
- [ ] All icon-only buttons have `aria-label`
- [ ] `prefers-reduced-motion` suppresses all CSS animations
- [ ] Focus ring visible on all interactive elements (2 px solid `--color-lantern`)
