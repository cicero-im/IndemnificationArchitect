# Handoff Document — Indemnification Architect

This document provides complete context for continuing development of the Indemnification Architect project.

## Project Overview

**Indemnification Architect** is a parametric legal drafting and analysis tool that makes indemnification clauses interactive and visual. It allows users to:

1. **Draft clauses** by adjusting sliders representing 22 components (obligation type, triggers, scope, caps, etc.)
2. **Analyze existing clauses** by pasting text and having an LLM map it to slider positions

## Current State

### ✅ Completed Features

**Core Application**
- Full React/Next.js 14+ frontend with TypeScript
- 22 component sliders (15 primary + 7 IP sub-components)
- Master slider with bidirectional adjustment
- Real-time clause assembly from component positions
- Risk signal panel showing cross-component interactions
- Dark-themed UI with Tailwind CSS

**Data Layer**
- `components.json` — All 22 components with positions, clause fragments, impacts, weights
- `interactions.json` — 18 cross-component interaction definitions with trigger conditions
- `clauseTemplates.json` — Clause structure templates with placeholders
- `presets.json` — Contract type presets (SaaS, Construction, Professional Services, Licensing)

**Computation Engine**
- `calculator.ts` — Master position calculation with weight redistribution
- `interactions.ts` — Interaction detection engine with condition evaluation
- `assembler.ts` — Clause fragment assembly with template resolution

**LLM Integration**
- Multi-provider support: Anthropic, OpenAI, Google, Groq, OpenRouter, Ollama
- `/api/parse` — Clause parsing endpoint (sends taxonomy, receives component mapping)
- `/api/smooth` — Clause smoothing endpoint (polishes assembled text)
- `/api/settings` — Provider status and connection testing

**API Key Management**
- `secureStorage.ts` — Web Crypto API encryption (AES-GCM, PBKDF2)
- Settings dialog with API key input, save, and clear functionality
- Keys can be configured via .env or encrypted browser storage
- Browser-stored keys take priority over .env keys

**Analysis Mode UX**
- Progress overlay with stages (sending → processing → parsing → complete)
- Elapsed time counter
- Cancel button with AbortController
- Timeout warnings at 60s and 120s thresholds

## Architecture Overview

```
Frontend (React/Next.js)
├── Components
│   ├── MasterSlider — Weighted aggregate position (0-100), bidirectional
│   ├── ComponentGroup — Accordion groups for component categories
│   ├── ComponentSlider — Individual slider with enable/disable checkbox
│   ├── ClauseDisplay — Real-time assembled clause with copy functionality
│   ├── RiskSignalPanel — Active interactions display (red/yellow/green)
│   ├── ClauseInput — Paste/upload for analysis mode with progress UI
│   └── SettingsDialog — LLM provider and API key configuration
│
├── Store (Zustand)
│   ├── useStore — Main app state (positions, enabled, mode, parsing status)
│   └── useSettingsStore — LLM settings, API keys, hydration state
│
├── Engine (client-side, synchronous)
│   ├── calculator — Master position = Σ(normalizedPos × effectiveWeight)
│   ├── interactions — Evaluates 18 trigger conditions against current state
│   └── assembler — Resolves {{componentId}} placeholders to clause fragments
│
└── API Routes (server-side, async)
    ├── /api/parse — Builds taxonomy prompt, calls LLM, validates response
    ├── /api/smooth — Sends assembled text to LLM for professional polish
    └── /api/settings — Returns provider status, tests connections
```

## Key Data Structures

### Component State
```typescript
interface ComponentState {
  enabled: boolean;     // Whether component is active
  position: number;     // Current position index (0 to maxPosition)
}
```

### Parsed Clause Result
```typescript
interface ParsedClauseResult {
  components: Record<string, {
    enabled: boolean;
    position: number;
    confidence: number;  // 0.0-1.0
    excerpt: string;     // Text from original clause
    reasoning: string;   // Why this position was chosen
  }>;
  overallBalance: number;  // 0-100
  warnings: string[];
  unmappedText: string[];
}
```

### Interaction
```typescript
interface Interaction {
  id: string;
  title: string;
  severity: 'green' | 'yellow' | 'red';
  componentIds: string[];
  triggerCondition: {
    type: 'AND' | 'OR';
    conditions: Array<{
      componentId: string;
      operator: '<=' | '>=' | '==' | '!=';
      value: number;
    }>;
  };
  explanation: string;
  recommendation: string;
}
```

## Mathematical Formulas

### Master Position Calculation

```
Master Position = Σ (normalizedPosition_i × effectiveWeight_i)

where:
  normalizedPosition_i = (position_i / maxPosition_i) × 100
  effectiveWeight_i = weight_i / Σ(weights of enabled components)
```

### Weight Redistribution

When component with weight W is disabled:
```
For each enabled component:
  effectiveWeight = weight / (1.0 - W)
```

This ensures disabled components have zero influence while maintaining total effective weight = 1.0.

### Bidirectional Master Slider

When master slider moves to target position:
```
delta = targetMasterPos - currentMasterPos

For each enabled component:
  availableMovement = (100 - normalizedPos) if delta > 0 else normalizedPos
  share = (availableMovement × weight) / Σ(all weightedAvailable)
  newPosition = clamp(normalizedPos + delta × share, 0, 100)
```

## Key Files

| Purpose | Location |
|---------|----------|
| Main entry point | `src/app/page.tsx` |
| Component definitions | `src/data/components.json` |
| Interaction definitions | `src/data/interactions.json` |
| Clause templates | `src/data/clauseTemplates.json` |
| Main store | `src/store/useStore.ts` |
| Settings store | `src/store/useSettingsStore.ts` |
| Master position calculator | `src/engine/calculator.ts` |
| Interaction detector | `src/engine/interactions.ts` |
| Clause assembler | `src/engine/assembler.ts` |
| LLM clients | `src/lib/llm/*.ts` |
| API routes | `src/app/api/*/route.ts` |
| Secure storage | `src/lib/secureStorage.ts` |
| Type definitions | `src/types/index.ts` |

## LLM Provider Details

### Client Interface
```typescript
interface LLMClient {
  complete(prompt: string, systemPrompt: string): Promise<string>;
  testConnection(): Promise<boolean>;
}
```

### Factory Pattern
```typescript
createLLMClient(provider: LLMProvider, options?: {
  model?: string;
  baseUrl?: string;
  apiKey?: string;
}): LLMClient
```

### Default Models
| Provider | Default Model |
|----------|---------------|
| Ollama | gpt-oss:120b-cloud |
| Anthropic | claude-sonnet-4-20250514 |
| OpenAI | gpt-4o |
| Google | gemini-2.0-flash |
| Groq | llama-3.3-70b-versatile |
| OpenRouter | anthropic/claude-sonnet-4 |

## Parsing Flow (Analysis Mode)

```
1. User pastes clause in ClauseInput
2. ClauseInput checks hydration state (ensures localStorage loaded)
3. ClauseInput retrieves API key from secure storage
4. POST /api/parse with clauseText, provider, model, apiKey
5. Server builds ~10KB taxonomy prompt from components.json
6. Server creates LLM client via factory
7. LLM receives system prompt + taxonomy + clause
8. LLM returns JSON mapping components to positions
9. Server validates (positions in range, confidence 0-1)
10. Server fills missing components with enabled: false
11. Client receives ParsedClauseResult
12. Client calls loadParsedResult() to hydrate store
13. UI re-renders with sliders at parsed positions
```

## Known Issues & Future Work

### Potential Improvements

1. **Prompt Optimization for Local Models**
   - The parse prompt is very long (includes full taxonomy ~10KB)
   - Can cause timeouts with slower local models
   - Consider: two-stage parsing, or sending taxonomy separately

2. **Clause Smoothing**
   - Currently not integrated into main drafting flow
   - Could be triggered automatically after assembly with debounce

3. **Export Features**
   - Basic clipboard export exists
   - Could add: Word doc export, PDF export, JSON config export

4. **Presets UI**
   - Data exists in `presets.json`
   - UI for loading/saving presets not fully implemented

5. **Jurisdiction Warnings**
   - Data structure exists in `jurisdictions.json`
   - Jurisdiction selector UI incomplete

### Bugs Fixed in Development

- ✅ Provider settings not passed to API routes (was defaulting to Anthropic)
- ✅ No visual feedback during analysis (added progress overlay)
- ✅ No way to cancel long-running requests (added cancel button with AbortController)
- ✅ No timeout warnings (added 60s and 120s thresholds)
- ✅ API keys only via .env (added encrypted browser storage)
- ✅ React hydration error on timestamp (added suppressHydrationWarning)
- ✅ Ollama model default was `llama3.3` which doesn't exist (changed to `gpt-oss:120b-cloud`)
- ✅ Settings store `setProvider` was resetting model even when provider unchanged

## Development Commands

```bash
# Install dependencies
npm install

# Start dev server (runs on http://localhost:3000)
npm run dev

# Type checking
npm run typecheck

# Build for production
npm run build

# Run production build
npm start

# Lint
npm run lint
```

## Testing the Application

1. **Start the dev server**: `npm run dev`

2. **Configure LLM Provider**:
   - Click "Settings" button in header
   - Select a provider (default is Ollama with gpt-oss:120b-cloud)
   - For cloud providers: enter API key and click Save
   - Click "Test Connection" to verify

3. **Draft Mode**:
   - Adjust sliders to change clause positions
   - Watch the clause text update in real-time
   - Check Risk Signal Panel for interaction alerts
   - Copy clause to clipboard with Copy button

4. **Analysis Mode**:
   - Paste an indemnification clause in the text area
   - Click "Analyze Clause"
   - Watch the progress overlay (stages, timer)
   - Sliders will be set to match the parsed clause
   - Disabled components (greyed out) weren't found in the clause

## Context from CLAUDE.md

The `CLAUDE.md` file in the project root contains comprehensive documentation including:
- Project identity and goals
- Complete architecture diagram
- Core concepts (components, interactions, master slider calculation)
- All 22 component weights and categories
- LLM provider configuration
- Complete file structure
- Technical decisions

**Always read `CLAUDE.md` first when starting work on this project.**

## Context from README.md

The `README.md` file contains:
- User-facing setup instructions
- Complete technical deep dive explaining:
  - Component data model
  - Master position calculation formula
  - Weight redistribution algorithm
  - Cross-component interaction detection
  - Clause assembly process
  - LLM parsing flow with prompt details
  - State management architecture
  - API key security implementation

**The README is now the authoritative source for "how it works" documentation.**
