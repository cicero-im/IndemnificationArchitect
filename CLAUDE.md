# CLAUDE.md — Indemnification Architect

## Project Identity

**Indemnification Architect** is a parametric legal drafting and analysis tool that transforms the most opaque risk allocation mechanism in commercial contracts — the indemnification clause — into an interactive, visual, educational application.

The tool does two things no existing legal technology does simultaneously:

1. **Drafting Mode:** Users adjust visual sliders representing every component of an indemnification clause (obligation type, triggers, scope, IP coverage, caps, notice, defense control, and twelve more). Each slider position maps to a specific legal posture on a spectrum from "strongly favors Party A" to "strongly favors Party B." As sliders move, the application generates a production-quality indemnification provision in real time, with cross-component interaction alerts surfacing when combinations create escape hatches, remedy gaps, or unintended risk exposure.

2. **Analysis Mode:** Users paste or upload an existing indemnification clause. An LLM parses the clause, maps it to component positions, and sets the sliders accordingly — instantly visualizing the risk balance of that clause. Components not present in the uploaded clause appear greyed out. Users can then modify the parsed clause by adjusting sliders (changing existing terms), checking boxes to add components (expanding coverage), or unchecking boxes to remove components (narrowing coverage). Every change dynamically regenerates the clause output.

The master slider at the top computes a weighted aggregate of all component positions, giving users an at-a-glance read of overall balance. The escape hatch signaling system (green/yellow/red indicators) alerts users when their selected combination of positions creates cross-component interactions that have material risk implications — such as breach-based triggers combined with uncapped indemnification creating an end-run around the agreement's liability cap.

## Implementation Status

### ✅ Completed Features

- **Data Layer**: All 22 components with complete position data in `components.json`, 18 interactions in `interactions.json`, clause templates, presets, and type definitions
- **Computation Engine**: Calculator, interactions detection, clause assembler
- **State Management**: Zustand stores for both application state (`useStore.ts`) and settings (`useSettingsStore.ts`)
- **Core UI**: Full component slider system, master slider, clause display, risk signal panel
- **LLM Integration**: Multi-provider support (Anthropic, OpenAI, Google, Groq, OpenRouter, Ollama)
- **Analysis Mode**: Clause parsing, comparison view, slider hydration
- **Export System**: Copy to clipboard functionality
- **API Key Management**: Encrypted browser storage for API keys via Web Crypto API
- **Progress UI**: Visual analysis progress with stages, timer, cancel button, timeout warnings

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           React Frontend                                 │
│                Next.js 14+ / TypeScript / Tailwind / Framer Motion       │
│                                                                         │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐  ┌────────────┐ │
│  │ Mode Toggle │  │ Master Slider│  │  Risk Signals  │  │  Settings  │ │
│  │ Draft/Parse │  │    Panel     │  │     Panel      │  │   Dialog   │ │
│  └─────────────┘  └──────────────┘  └────────────────┘  └────────────┘ │
│                                                                         │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │                    Component Slider System                          │ │
│  │                  15 primary + 7 IP sub-components                   │ │
│  │                                                                     │ │
│  │    Each slider has:                                                 │ │
│  │    • Enable/disable checkbox                                        │ │
│  │    • Position slider (3-8 discrete positions)                       │ │
│  │    • Party A/B impact panels (hover)                                │ │
│  │    • Risk badges (green/yellow/red)                                 │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │                    Clause Display Panel                             │ │
│  │                                                                     │ │
│  │    • Real-time generated clause text                                │ │
│  │    • Section-by-section breakdown                                   │ │
│  │    • Copy / Export controls                                         │ │
│  │    • "[DRAFT — Not Reviewed by Counsel]" footer                     │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│                              │                                          │
│                    ┌─────────┴─────────┐                                │
│                    │   Computation     │                                │
│                    │     Engine        │                                │
│                    │  (client-side)    │                                │
│                    │                   │                                │
│                    │ • calculator.ts   │                                │
│                    │ • interactions.ts │                                │
│                    │ • assembler.ts    │                                │
│                    └─────────┬─────────┘                                │
│                              │                                          │
│                    ┌─────────┴─────────┐                                │
│                    │  Multi-Provider   │                                │
│                    │    LLM API        │                                │
│                    │                   │                                │
│                    │ • /api/parse      │                                │
│                    │ • /api/smooth     │                                │
│                    │ • /api/settings   │                                │
│                    └───────────────────┘                                │
└─────────────────────────────────────────────────────────────────────────┘
```

## Core Technical Concepts

### 1. Components and Positions

The indemnification clause is decomposed into **22 adjustable components** (15 primary + 7 IP sub-components). Each component has 3-8 discrete **positions** on a spectrum from Party A favorable (position 0) to Party B favorable (max position).

**Component Structure:**
```typescript
{
  id: string,                    // Unique identifier
  name: string,                  // Display name
  weight: number,                // 0-1, contribution to master position
  description: string,           // Explanation
  category: "core" | "procedure" | "limitation" | "supporting" | "ip",
  parentId: string | null,       // null for primary, "ip" for IP sub-components
  defaultPosition: number,       // Starting position
  positions: Position[]          // Array of discrete positions
}
```

**Position Structure:**
```typescript
{
  index: number,                 // 0 = Party A favorable, max = Party B favorable
  label: string,                 // Full description
  shortLabel: string,            // Abbreviated for UI
  clauseFragment: string,        // Legal text to insert
  partyAImpact: string,          // Plain-language impact on Party A
  partyBImpact: string,          // Plain-language impact on Party B
  escapeHatchRisk: "green" | "yellow" | "red",
  escapeHatchNote: string,       // Explanation
  interactionIds: string[]       // Cross-component interactions
}
```

### 2. Component Weights

All 22 components have assigned weights that sum to exactly **1.00**:

| Component | Weight | Category |
|-----------|--------|----------|
| cap | 0.16 | limitation |
| triggers | 0.12 | core |
| scope | 0.11 | core |
| obligation | 0.07 | core |
| survival | 0.06 | limitation |
| notice | 0.05 | procedure |
| defenseControl | 0.05 | procedure |
| ip.rightsCovered | 0.05 | ip |
| settlementConsent | 0.045 | procedure |
| exclusivity | 0.04 | limitation |
| directionality | 0.035 | core |
| contributoryFault | 0.035 | supporting |
| coveredPersons | 0.025 | supporting |
| insurance | 0.025 | supporting |
| ip.exclusions | 0.025 | ip |
| ip.remediation | 0.025 | ip |
| ip.openSource | 0.025 | ip |
| ip.infringementStandard | 0.02 | ip |
| ip.damages | 0.02 | ip |
| mitigate | 0.02 | supporting |
| ip.geoScope | 0.015 | ip |
| subrogation | 0.015 | supporting |

### 3. Master Position Calculation

**Formula:**
```
Master Position = Σ (normalizedPosition_i × effectiveWeight_i)

where:
  normalizedPosition_i = (position_i / maxPosition_i) × 100
  effectiveWeight_i = weight_i / Σ(weights of enabled components)
```

**Weight Redistribution:** When a component is disabled, its weight is redistributed proportionally to remaining enabled components. This ensures:
- Disabled components don't affect master position
- Total effective weight always equals 1.0

**Balance Classification:**
| Score | Classification |
|-------|----------------|
| 0-29 | Strongly Favors Party A |
| 30-44 | Moderately Favors Party A |
| 45-55 | Balanced |
| 56-70 | Moderately Favors Party B |
| 71-100 | Strongly Favors Party B |

### 4. Cross-Component Interactions

18 documented interactions detect when combinations create risk conditions:

**Interaction Structure:**
```typescript
{
  id: string,
  title: string,
  severity: "green" | "yellow" | "red",
  componentIds: string[],
  triggerCondition: {
    type: "AND" | "OR",
    conditions: [
      { componentId: string, operator: "<=" | ">=" | "==" | "!=", value: number }
    ]
  },
  explanation: string,
  recommendation: string
}
```

**Critical Interactions (RED severity):**
- `int_cap_bypass`: Breach triggers + uncapped = liability cap bypass
- `int_consequential_pathway`: Consequential scope + uncapped = unlimited consequentials
- `int_oss_copyleft`: OSS excluded + copyrights included = interpretive conflict

**Detection Algorithm:**
```
For each interaction:
  Evaluate all conditions against current component states
  Disabled components → condition evaluates to false
  If (AND: all true) or (OR: any true): interaction is active
Sort active interactions by severity (red → yellow → green)
```

### 5. Clause Assembly

**Process:**
1. Load templates from `clauseTemplates.json`
2. For each section, check if required components are enabled
3. Resolve `{{componentId}}` placeholders with clause fragments
4. Build structured output with sections, subsections, defined terms
5. Generate raw text for display/export

**Template Example:**
```json
{
  "id": "general_main",
  "template": "{{directionality}} {{obligation}} the Indemnified Party from {{scope}} arising out of {{triggers}}.",
  "sourceComponents": ["directionality", "obligation", "scope", "triggers"]
}
```

### 6. Clause Parsing (Analysis Mode)

**Flow:**
```
User pastes clause → POST /api/parse → Server builds prompt with full taxonomy
→ LLM analyzes clause → Returns JSON mapping → Server validates
→ Client hydrates sliders → UI updates
```

**LLM Response Format:**
```typescript
{
  components: {
    [componentId]: {
      enabled: boolean,
      position: number,
      confidence: number,  // 0.0-1.0
      excerpt: string,
      reasoning: string
    }
  },
  overallBalance: number,
  warnings: string[],
  unmappedText: string[]
}
```

## File Structure

```
indemnification-architect/
├── CLAUDE.md                          ← This file
├── README.md                          ← User documentation with technical deep dive
├── LICENSE                            ← MIT License
├── docs/
│   ├── screenshots/                   ← UI screenshots for README
│   ├── KNOWLEDGE_BASE.md              ← Complete indemnification taxonomy
│   ├── DEVELOPMENT_PLAN.md            ← Phase-by-phase build plan
│   ├── INTERACTION_MATRIX.md          ← Cross-component interaction details
│   └── HANDOFF.md                     ← Developer handoff document
├── src/
│   ├── app/                           ← Next.js App Router
│   │   ├── layout.tsx                 ← Root layout with fonts
│   │   ├── page.tsx                   ← Main application page
│   │   ├── globals.css                ← Global styles (Tailwind)
│   │   └── api/
│   │       ├── parse/route.ts         ← LLM clause parsing endpoint
│   │       ├── smooth/route.ts        ← LLM clause smoothing endpoint
│   │       └── settings/route.ts      ← Provider status and connection testing
│   ├── components/
│   │   ├── MasterSlider.tsx           ← Overall balance slider
│   │   ├── ComponentGroup.tsx         ← Accordion groups for categories
│   │   ├── ComponentSlider.tsx        ← Individual component slider
│   │   ├── IPSection.tsx              ← IP-specific components
│   │   ├── ClauseDisplay.tsx          ← Real-time generated clause
│   │   ├── RiskSignalPanel.tsx        ← Active interactions display
│   │   ├── ClauseInput.tsx            ← Paste/upload for Analysis Mode
│   │   ├── SettingsDialog.tsx         ← LLM provider and API key configuration
│   │   └── ui/                        ← Shared primitives (Badge, Card, Button, Tooltip)
│   ├── data/
│   │   ├── components.json            ← All 22 component definitions (weights, positions)
│   │   ├── interactions.json          ← All 18 interaction definitions (triggers, severity)
│   │   ├── clauseTemplates.json       ← Clause structure templates
│   │   └── presets.json               ← Contract type presets
│   ├── engine/
│   │   ├── calculator.ts              ← Master position computation + weight redistribution
│   │   ├── interactions.ts            ← Interaction detection engine
│   │   ├── assembler.ts               ← Fragment assembly + template resolution
│   │   └── index.ts                   ← Engine exports
│   ├── store/
│   │   ├── useStore.ts                ← Main application state (Zustand)
│   │   └── useSettingsStore.ts        ← LLM settings and API key state
│   ├── hooks/
│   │   ├── useComponents.ts           ← Component data hooks
│   │   ├── useDebounce.ts             ← Debounce utility
│   │   ├── useInteractions.ts         ← Interaction hooks
│   │   └── index.ts                   ← Hook exports
│   ├── types/
│   │   └── index.ts                   ← TypeScript type definitions
│   └── lib/
│       ├── secureStorage.ts           ← Encrypted API key storage (Web Crypto API)
│       ├── export.ts                  ← Export utilities (clipboard)
│       └── llm/                       ← LLM client implementations
│           ├── index.ts               ← Client factory
│           ├── types.ts               ← LLMClient interface
│           ├── anthropic.ts           ← Anthropic Claude client
│           ├── openai.ts              ← OpenAI GPT client
│           ├── google.ts              ← Google Gemini client
│           ├── groq.ts                ← Groq client
│           ├── openrouter.ts          ← OpenRouter client
│           └── ollama.ts              ← Ollama local inference client
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.mjs
```

## LLM Provider Configuration

### Supported Providers

| Provider | Default Model | Configuration |
|----------|---------------|---------------|
| Ollama | gpt-oss:120b-cloud | Base URL (default: localhost:11434) |
| Anthropic | claude-sonnet-4-20250514 | API key (env or browser) |
| OpenAI | gpt-4o | API key (env or browser) |
| Google AI | gemini-2.0-flash | API key (env or browser) |
| Groq | llama-3.3-70b-versatile | API key (env or browser) |
| OpenRouter | anthropic/claude-sonnet-4 | API key (env or browser) |

### API Key Management

**Two configuration methods:**

1. **Environment Variables** (`.env` file):
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   OPENAI_API_KEY=sk-...
   GOOGLE_API_KEY=...
   GROQ_API_KEY=gsk_...
   OPENROUTER_API_KEY=sk-or-...
   OLLAMA_BASE_URL=http://localhost:11434
   ```

2. **Browser Storage** (Settings Dialog):
   - Keys encrypted using Web Crypto API (AES-GCM)
   - Stored in localStorage with encryption
   - Never transmitted in plain text
   - Can be cleared from Settings dialog

**Priority:** Browser-stored key → Environment variable → Error

### API Key Security

- **Encryption**: AES-GCM with PBKDF2 key derivation (100,000 iterations)
- **Storage**: Base64-encoded ciphertext in localStorage
- **Transmission**: Only sent in request body when needed (HTTPS)
- **Server-side**: Keys never logged or persisted

## State Management

### Main Store (`useStore.ts`)

```typescript
{
  mode: "drafting" | "analysis",
  componentStates: Record<componentId, { enabled: boolean, position: number }>,
  originalClause: string | null,
  parsedResult: ParsedClauseResult | null,
  smoothedClause: string | null,
  smoothingInProgress: boolean,
  parsingInProgress: boolean,

  // Actions
  setComponentPosition(id, position),
  setComponentEnabled(id, enabled),
  setMasterPosition(position),
  loadParsedResult(result),
  resetToDefaults()
}
```

### Settings Store (`useSettingsStore.ts`)

```typescript
{
  llmProvider: LLMProvider,
  llmModel: string,
  ollamaBaseUrl: string,
  apiKeyStatus: Record<LLMProvider, boolean>,
  _hasHydrated: boolean,

  // Actions
  setProvider(provider),
  setModel(model),
  setApiKey(provider, key),
  getApiKey(provider)
}
```

### Derived Selectors

```typescript
useMasterPosition()       // Computed 0-100 balance
useActiveInteractions()   // Triggered interactions
useAssembledClause()      // Generated clause object
useEffectiveWeights()     // Weight distribution
```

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

## Legal Disclaimers

Every page must include: "This tool generates draft language for informational and educational purposes. Output should be reviewed by qualified legal counsel."

All exported clauses must include: "[DRAFT — Not Reviewed by Counsel]"

The tool must never claim to provide legal advice or create an attorney-client relationship.

## Reference Materials

- `README.md` — User-facing documentation with complete technical deep dive
- `docs/KNOWLEDGE_BASE.md` — Complete taxonomy of all components, positions, and impact analysis
- `docs/DEVELOPMENT_PLAN.md` — Detailed phase-by-phase build plan with deliverables
- `docs/INTERACTION_MATRIX.md` — Cross-component interaction details and trigger conditions
- `docs/HANDOFF.md` — Developer handoff document
