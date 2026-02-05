# CLAUDE.md — Indemnification Architect

## Project Identity

**Indemnification Architect** is a parametric legal drafting and analysis tool that transforms the most opaque risk allocation mechanism in commercial contracts — the indemnification clause — into an interactive, visual, educational application.

The tool does two things no existing legal technology does simultaneously:

1. **Drafting Mode:** Users adjust visual sliders representing every component of an indemnification clause (obligation type, triggers, scope, IP coverage, caps, notice, defense control, and twelve more). Each slider position maps to a specific legal posture on a spectrum from "strongly favors Party A" to "strongly favors Party B." As sliders move, the application generates a production-quality indemnification provision in real time, with cross-component interaction alerts surfacing when combinations create escape hatches, remedy gaps, or unintended risk exposure.

2. **Analysis Mode:** Users paste or upload an existing indemnification clause. An LLM parses the clause, maps it to component positions, and sets the sliders accordingly — instantly visualizing the risk balance of that clause. Components not present in the uploaded clause appear greyed out. Users can then modify the parsed clause by adjusting sliders (changing existing terms), checking boxes to add components (expanding coverage), or unchecking boxes to remove components (narrowing coverage). Every change dynamically regenerates the clause output.

The master slider at the top computes a weighted aggregate of all component positions, giving users an at-a-glance read of overall balance. The escape hatch signaling system (green/yellow/red indicators) alerts users when their selected combination of positions creates cross-component interactions that have material risk implications — such as breach-based triggers combined with uncapped indemnification creating an end-run around the agreement's liability cap.

## Why This Matters

Indemnification provisions are in every commercial contract but are understood by a surprisingly small number of practitioners. They interact with limitation of liability clauses, consequential damages waivers, insurance requirements, and governing law in ways that can dramatically amplify or nullify their intended effect. A clause that looks balanced on its face may contain structural escape hatches that experienced negotiators exploit. This tool makes those dynamics visible.

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                  React Frontend                      │
│  Next.js 14+ / TypeScript / Tailwind / Framer Motion │
│                                                     │
│  ┌────────────┐ ┌──────────────┐ ┌───────────────┐ │
│  │ Mode Toggle│ │ Master Slider│ │ Risk Signals  │ │
│  │ Draft/Parse│ │   Panel      │ │   Panel       │ │
│  └────────────┘ └──────────────┘ └───────────────┘ │
│  ┌──────────────────────────────────────────────┐   │
│  │         Component Slider System               │   │
│  │  16 primary + 7 IP sub-components             │   │
│  │  Each with: enable/disable checkbox           │   │
│  │            slider (when enabled)              │   │
│  │            impact panels (hover)              │   │
│  │            risk badges                        │   │
│  └──────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────┐   │
│  │         Clause Display Panel                  │   │
│  │  Real-time generated clause text              │   │
│  │  Segment highlighting (linked to sliders)     │   │
│  │  Copy / Export controls                       │   │
│  └──────────────────────────────────────────────┘   │
│                       │                             │
│              ┌────────┴────────┐                    │
│              │  Computation    │                    │
│              │  Engine         │                    │
│              │  (client-side)  │                    │
│              └────────┬────────┘                    │
│                       │                             │
│              ┌────────┴────────┐                    │
│              │  Anthropic API  │                    │
│              │  (server route) │                    │
│              │  - Smoothing    │                    │
│              │  - Parsing      │                    │
│              └─────────────────┘                    │
└─────────────────────────────────────────────────────┘
```

## Core Concepts

### Components and Positions

The indemnification clause is decomposed into **23 adjustable components** (16 primary + 7 IP sub-components). Each component has 4-8 discrete **positions** on a spectrum from Party A favorable (position 0) to Party B favorable (max position). Each position maps to:

- A **clause fragment** (the actual legal text)
- **Party A impact** explanation
- **Party B impact** explanation
- **Escape hatch risk** level (green/yellow/red)
- **Interaction IDs** linking to cross-component interactions

### The Enable/Disable System

Every component has a boolean `enabled` state:

- **Enabled + slider position** = component is active, its clause fragment is included in output, its weight counts in master slider calculation
- **Disabled (greyed out)** = component is not present in the clause, its weight is excluded from master slider calculation, no clause fragment generated

In **Drafting Mode**, all components start enabled at center positions.

In **Analysis Mode**, the LLM parser determines which components are present in the uploaded clause and sets enabled/disabled accordingly. Users can then toggle components on/off with checkboxes.

### Cross-Component Interactions

18 documented interactions detect when combinations of component positions create risk conditions. Each interaction has:

- A machine-evaluable **trigger condition** (e.g., `triggers.position <= 2 AND cap.position == 0`)
- A **severity level** (red/yellow/green)
- An **explanation** of the risk
- A **recommendation**

The interaction engine runs on every state change and surfaces active interactions in the Risk Signal Panel.

### Master Slider

The master slider is a **computed value** — a weighted average of all enabled component positions, normalized to 0-100. Weights are defined in the knowledge base and sum to 1.00. When a component is disabled, its weight is redistributed proportionally across enabled components.

The master slider is bidirectional: dragging it adjusts all enabled sub-sliders proportionally.

### Clause Assembly + LLM Smoothing

**Phase 1 (instant):** Template-based fragment assembly. Deterministic, runs client-side, produces a structurally correct but potentially stilted clause.

**Phase 2 (async, ~1-2s):** LLM smoothing via Anthropic API. Takes the assembled fragments and produces professionally drafted prose while preserving exact legal substance. Debounced (800ms after last interaction). Fallback: raw assembly displayed if LLM unavailable.

### Clause Parsing (Analysis Mode)

When a user pastes/uploads an existing clause, the application:

1. Sends the clause to the Anthropic API with a structured prompt
2. The LLM returns a JSON object mapping each component to: `{ enabled: boolean, position: number, confidence: number, excerpt: string }`
3. The application sets slider states from the parsed result
4. Components with `enabled: false` appear greyed out
5. Components with low confidence show a visual indicator
6. The original clause text is displayed alongside the parsed/generated version for comparison

## File Structure

```
indemnification-architect/
├── CLAUDE.md                          ← This file
├── docs/
│   ├── KNOWLEDGE_BASE.md             ← Complete indemnification taxonomy
│   ├── DEVELOPMENT_PLAN.md           ← Phase-by-phase build plan
│   └── INTERACTION_MATRIX.md         ← Cross-component interaction details
├── src/
│   ├── app/                           ← Next.js App Router
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── api/
│   │       ├── smooth/route.ts        ← LLM clause smoothing endpoint
│   │       └── parse/route.ts         ← LLM clause parsing endpoint
│   ├── components/
│   │   ├── MasterSlider.tsx
│   │   ├── ComponentGroup.tsx
│   │   ├── ComponentSlider.tsx
│   │   ├── IPSection.tsx
│   │   ├── IPCoverageMap.tsx
│   │   ├── ClauseDisplay.tsx
│   │   ├── RiskSignalPanel.tsx
│   │   ├── ClauseInput.tsx            ← Paste/upload for Analysis Mode
│   │   ├── ModeToggle.tsx
│   │   ├── ExportControls.tsx
│   │   └── ui/                        ← Shared primitives
│   ├── data/
│   │   ├── components.json            ← All 23 component definitions
│   │   ├── interactions.json          ← All 18 interaction definitions
│   │   ├── clauseTemplates.json       ← Clause structure templates
│   │   ├── presets.json               ← Contract type presets
│   │   └── jurisdictions.json         ← Anti-indemnity statute data
│   ├── engine/
│   │   ├── calculator.ts              ← Master position computation
│   │   ├── interactions.ts            ← Interaction detection
│   │   ├── assembler.ts               ← Fragment assembly
│   │   └── parser.ts                  ← Client-side parsing utilities
│   ├── store/
│   │   └── useStore.ts                ← Zustand state management
│   ├── types/
│   │   └── index.ts                   ← TypeScript type definitions
│   └── lib/
│       ├── anthropic.ts               ← API client wrapper
│       └── export.ts                  ← Export utilities (clipboard, docx)
├── tests/
│   ├── engine/                        ← Unit tests for computation
│   ├── components/                    ← Component tests
│   └── e2e/                           ← End-to-end tests
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.ts
```

## Development Phases

### Phase 1: Data Layer (do this first)
Convert the knowledge base into structured JSON data files. All 23 components with complete position data, all 18 interactions with machine-evaluable triggers, clause templates, and type definitions. **This phase is the foundation — nothing else works without correct data.**

### Phase 2: Core UI
Build the component slider system, master slider, clause display panel, and risk signal panel. Focus on the interaction model: slider moves → state updates → interactions detect → clause regenerates → risk signals update. All client-side, no LLM yet.

### Phase 3: Enable/Disable System
Add checkbox toggles to every component. Implement weight redistribution when components are disabled. Ensure clause assembly gracefully handles missing components. This is the foundation for Analysis Mode.

### Phase 4: Computation Engine
Master position calculator, bidirectional slider adjustment, interaction detection engine, and fragment assembly engine. All with comprehensive unit tests.

### Phase 5: LLM Integration
Anthropic API routes for clause smoothing and clause parsing. Caching layer. Validation pipeline for smoothed output. Debounced calls with instant raw display.

### Phase 6: Analysis Mode
Clause input (paste/upload), LLM parsing, slider state hydration from parsed results, comparison view (original vs. modified), and the full enable/disable/modify workflow.

### Phase 7: Polish
Accessibility, performance optimization, export system, preset configurations, jurisdiction warnings, responsive design.

## Key Technical Decisions

1. **State management:** Zustand over Redux — lighter, simpler, better for computed values
2. **Animation:** Framer Motion for spring physics on sliders and layout transitions
3. **UI primitives:** Radix UI for accessible accordion, tooltip, dialog, slider
4. **LLM model:** Claude Sonnet for smoothing/parsing (fast, accurate, cost-effective)
5. **Caching:** Position hash → smoothed clause (deterministic mapping, cache indefinitely)
6. **Styling:** Tailwind CSS with a dark-first design that avoids generic AI aesthetics

## Legal Disclaimers (Must Be Present in Production)

Every page must include: "This tool generates draft language for informational and educational purposes. Output should be reviewed by qualified legal counsel."

All exported clauses must include: "[DRAFT — Not Reviewed by Counsel]"

The tool must never claim to provide legal advice or create an attorney-client relationship.

## Reference Materials

- `docs/KNOWLEDGE_BASE.md` — Complete taxonomy of all components, positions, and impact analysis
- `docs/DEVELOPMENT_PLAN.md` — Detailed phase-by-phase build plan with deliverables
- `docs/INTERACTION_MATRIX.md` — Cross-component interaction details and trigger conditions
