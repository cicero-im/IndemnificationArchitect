# CLAUDE.md — Indemnification Architect

## Project Identity

**Indemnification Architect** is a parametric legal drafting and analysis tool that transforms the most opaque risk allocation mechanism in commercial contracts — the indemnification clause — into an interactive, visual, educational application.

The tool does two things no existing legal technology does simultaneously:

1. **Drafting Mode:** Users adjust visual sliders representing every component of an indemnification clause (obligation type, triggers, scope, IP coverage, caps, notice, defense control, and twelve more). Each slider position maps to a specific legal posture on a spectrum from "strongly favors Party A" to "strongly favors Party B." As sliders move, the application generates a production-quality indemnification provision in real time, with cross-component interaction alerts surfacing when combinations create escape hatches, remedy gaps, or unintended risk exposure.

2. **Analysis Mode:** Users paste or upload an existing indemnification clause. An LLM parses the clause, maps it to component positions, and sets the sliders accordingly — instantly visualizing the risk balance of that clause. Components not present in the uploaded clause appear greyed out. Users can then modify the parsed clause by adjusting sliders (changing existing terms), checking boxes to add components (expanding coverage), or unchecking boxes to remove components (narrowing coverage). Every change dynamically regenerates the clause output.

The master slider at the top computes a weighted aggregate of all component positions, giving users an at-a-glance read of overall balance. The escape hatch signaling system (green/yellow/red indicators) alerts users when their selected combination of positions creates cross-component interactions that have material risk implications — such as breach-based triggers combined with uncapped indemnification creating an end-run around the agreement's liability cap.

## Current Implementation Status

### ✅ Completed Features

- **Data Layer (Phase 1)**: All 22 components with complete position data in `components.json`, 18 interactions in `interactions.json`, clause templates, presets, and type definitions
- **Computation Engine (Phase 2)**: Calculator, interactions detection, clause assembler with unit tests
- **State Management (Phase 3)**: Zustand stores for both application state (`useStore.ts`) and settings (`useSettingsStore.ts`)
- **Core UI (Phase 4)**: Full component slider system, master slider, clause display, risk signal panel
- **LLM Integration (Phase 5)**: Multi-provider support (Anthropic, OpenAI, Google, Groq, OpenRouter, Ollama)
- **Analysis Mode (Phase 6)**: Clause parsing, comparison view, slider hydration
- **Export System (Phase 7)**: Copy to clipboard, export functionality
- **API Key Management**: Encrypted browser storage for API keys via Web Crypto API
- **Progress UI**: Visual analysis progress with stages, timer, cancel button, timeout warnings

### 🏗️ Architecture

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
│  │  15 primary + 7 IP sub-components             │   │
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
│              │  Multi-Provider │                    │
│              │  LLM API        │                    │
│              │  - Anthropic    │                    │
│              │  - OpenAI       │                    │
│              │  - Google       │                    │
│              │  - Groq         │                    │
│              │  - OpenRouter   │                    │
│              │  - Ollama       │                    │
│              └─────────────────┘                    │
└─────────────────────────────────────────────────────┘
```

## Core Concepts

### Components and Positions

The indemnification clause is decomposed into **22 adjustable components** (15 primary + 7 IP sub-components). Each component has 3-8 discrete **positions** on a spectrum from Party A favorable (position 0) to Party B favorable (max position). Each position maps to:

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

**Phase 2 (async, ~1-2s):** LLM smoothing via configured provider. Takes the assembled fragments and produces professionally drafted prose while preserving exact legal substance. Debounced (800ms after last interaction). Fallback: raw assembly displayed if LLM unavailable.

### Clause Parsing (Analysis Mode)

When a user pastes/uploads an existing clause, the application:

1. Sends the clause to the configured LLM with a structured prompt
2. The LLM returns a JSON object mapping each component to: `{ enabled: boolean, position: number, confidence: number, excerpt: string }`
3. The application sets slider states from the parsed result
4. Components with `enabled: false` appear greyed out
5. Components with low confidence show a visual indicator
6. The original clause text is displayed alongside the parsed/generated version for comparison

## File Structure

```
indemnification-architect/
├── CLAUDE.md                          ← This file
├── README.md                          ← User-facing documentation
├── docs/
│   ├── KNOWLEDGE_BASE.md             ← Complete indemnification taxonomy
│   ├── DEVELOPMENT_PLAN.md           ← Phase-by-phase build plan
│   └── INTERACTION_MATRIX.md         ← Cross-component interaction details
├── src/
│   ├── app/                           ← Next.js App Router
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   └── api/
│   │       ├── smooth/route.ts        ← LLM clause smoothing endpoint
│   │       ├── parse/route.ts         ← LLM clause parsing endpoint
│   │       └── settings/route.ts      ← Provider status and connection testing
│   ├── components/
│   │   ├── MasterSlider.tsx
│   │   ├── ComponentGroup.tsx
│   │   ├── ComponentSlider.tsx
│   │   ├── IPSection.tsx
│   │   ├── ClauseDisplay.tsx
│   │   ├── RiskSignalPanel.tsx
│   │   ├── ClauseInput.tsx            ← Paste/upload for Analysis Mode
│   │   ├── ExportControls.tsx
│   │   ├── SettingsDialog.tsx         ← LLM provider and API key configuration
│   │   └── ui/                        ← Shared primitives (Badge, Card, Button, etc.)
│   ├── data/
│   │   ├── components.json            ← All 22 component definitions
│   │   ├── interactions.json          ← All 18 interaction definitions
│   │   ├── clauseTemplates.json       ← Clause structure templates
│   │   └── presets.json               ← Contract type presets
│   ├── engine/
│   │   ├── calculator.ts              ← Master position computation
│   │   ├── interactions.ts            ← Interaction detection
│   │   └── assembler.ts               ← Fragment assembly
│   ├── store/
│   │   ├── useStore.ts                ← Main application state (Zustand)
│   │   └── useSettingsStore.ts        ← LLM settings and API key state
│   ├── types/
│   │   └── index.ts                   ← TypeScript type definitions
│   └── lib/
│       ├── secureStorage.ts           ← Encrypted API key storage (Web Crypto API)
│       ├── export.ts                  ← Export utilities (clipboard, docx)
│       └── llm/                       ← LLM client implementations
│           ├── index.ts               ← Client factory
│           ├── types.ts               ← LLMClient interface
│           ├── anthropic.ts           ← Anthropic Claude client
│           ├── openai.ts              ← OpenAI GPT client
│           ├── google.ts              ← Google Gemini client
│           ├── groq.ts                ← Groq client
│           ├── openrouter.ts          ← OpenRouter client
│           └── ollama.ts              ← Ollama local inference client
├── tests/
│   └── engine/                        ← Unit tests for computation engine
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.mjs
```

## LLM Provider Configuration

### Supported Providers

| Provider | Models | Configuration |
|----------|--------|---------------|
| Anthropic | claude-sonnet-4-20250514, claude-opus-4-20250514, claude-3-5-haiku | API key (env or browser) |
| OpenAI | gpt-4o, gpt-4o-mini, gpt-4-turbo | API key (env or browser) |
| Google AI | gemini-2.0-flash, gemini-1.5-pro | API key (env or browser) |
| Groq | llama-3.3-70b-versatile, mixtral-8x7b-32768 | API key (env or browser) |
| OpenRouter | Multiple providers via routing | API key (env or browser) |
| Ollama | Any locally installed model | Base URL (default: localhost:11434) |

### API Key Management

API keys can be configured in two ways:

1. **Environment Variables** (`.env` file):
   ```
   ANTHROPIC_API_KEY=sk-...
   OPENAI_API_KEY=sk-...
   GOOGLE_API_KEY=...
   GROQ_API_KEY=...
   OPENROUTER_API_KEY=...
   OLLAMA_BASE_URL=http://localhost:11434
   ```

2. **Browser Storage** (Settings Dialog):
   - Keys are encrypted using Web Crypto API (AES-GCM)
   - Stored in localStorage with encryption
   - Never transmitted to server in plain text
   - Can be cleared from the Settings dialog

### Provider Priority

When making API calls:
1. Browser-stored key (if configured)
2. Environment variable key
3. Error if neither available

## Key Technical Decisions

1. **State management:** Zustand over Redux — lighter, simpler, better for computed values
2. **Animation:** Framer Motion for spring physics on sliders and layout transitions
3. **UI primitives:** Radix UI for accessible accordion, tooltip, dialog, slider
4. **LLM providers:** Multi-provider support with factory pattern
5. **API key security:** Web Crypto API for encrypted browser storage
6. **Styling:** Tailwind CSS with a dark-first design that avoids generic AI aesthetics

## Running the Application

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run production build
npm start
```

## Legal Disclaimers (Must Be Present in Production)

Every page must include: "This tool generates draft language for informational and educational purposes. Output should be reviewed by qualified legal counsel."

All exported clauses must include: "[DRAFT — Not Reviewed by Counsel]"

The tool must never claim to provide legal advice or create an attorney-client relationship.

## Reference Materials

- `docs/KNOWLEDGE_BASE.md` — Complete taxonomy of all components, positions, and impact analysis
- `docs/DEVELOPMENT_PLAN.md` — Detailed phase-by-phase build plan with deliverables
- `docs/INTERACTION_MATRIX.md` — Cross-component interaction details and trigger conditions
- `README.md` — User-facing documentation with setup instructions
