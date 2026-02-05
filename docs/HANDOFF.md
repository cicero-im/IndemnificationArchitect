# Handoff Document — Indemnification Architect

This document provides context for another Claude Code instance to continue development of the Indemnification Architect project.

## Project Overview

**Indemnification Architect** is a parametric legal drafting and analysis tool that makes indemnification clauses interactive and visual. It allows users to:

1. **Draft clauses** by adjusting sliders representing 22 components (obligation type, triggers, scope, caps, etc.)
2. **Analyze existing clauses** by pasting text and having an LLM map it to slider positions

## Current State (As of Handoff)

### Completed Features

✅ **Core Application**
- Full React/Next.js 14+ frontend with TypeScript
- 22 component sliders (15 primary + 7 IP sub-components)
- Master slider with bidirectional adjustment
- Real-time clause assembly from component positions
- Risk signal panel showing cross-component interactions
- Dark-themed UI with Tailwind CSS

✅ **Data Layer**
- `components.json` — All 22 components with positions, clause fragments, impacts
- `interactions.json` — 18 cross-component interaction definitions
- `clauseTemplates.json` — Clause structure templates
- `presets.json` — Contract type presets

✅ **Computation Engine**
- `calculator.ts` — Master position calculation with weight redistribution
- `interactions.ts` — Interaction detection engine
- `assembler.ts` — Clause fragment assembly

✅ **LLM Integration**
- Multi-provider support: Anthropic, OpenAI, Google, Groq, OpenRouter, Ollama
- `/api/parse` — Clause parsing endpoint
- `/api/smooth` — Clause smoothing endpoint
- `/api/settings` — Provider status and connection testing

✅ **API Key Management**
- `secureStorage.ts` — Web Crypto API encryption for browser-stored keys
- Settings dialog with API key input, save, and clear functionality
- Keys can be configured via .env or browser storage
- Browser-stored keys take priority over .env keys

✅ **Analysis Mode UX**
- Progress overlay with stages (sending → processing → parsing → complete)
- Elapsed time counter
- Cancel button with AbortController
- Timeout warnings at 60s and 120s thresholds
- Cancelled state message

### Key Files Modified in Last Session

1. **`src/lib/secureStorage.ts`** (NEW)
   - Web Crypto API encryption utilities
   - Functions: `setSecureItem()`, `getSecureItem()`, `removeSecureItem()`, `hasSecureItem()`
   - Uses AES-GCM encryption with PBKDF2 key derivation

2. **`src/store/useSettingsStore.ts`** (UPDATED)
   - Added `apiKeyStatus: Record<LLMProvider, boolean>`
   - Added `setApiKey()`, `clearApiKey()`, `getApiKey()`, `loadApiKeyStatus()`

3. **`src/components/SettingsDialog.tsx`** (UPDATED)
   - API key input with password field
   - Show/hide toggle, save button, clear button
   - Status badges for browser vs .env keys
   - Sends API key with test connection

4. **`src/components/ClauseInput.tsx`** (UPDATED)
   - Added 'cancelled' stage to analysis stages
   - Added `abortControllerRef` for cancellable requests
   - Added `handleCancel()` function
   - Added timeout warnings at 60s and 120s
   - Added Cancel Analysis button
   - Retrieves API key from secure storage when making requests

5. **`src/lib/llm/*.ts`** (UPDATED)
   - All clients now accept optional `apiKey` parameter in constructor
   - Factory passes `apiKey` to clients

6. **`src/app/api/parse/route.ts`** (UPDATED)
   - Accepts `apiKey` in request body
   - Passes to LLM client factory

7. **`src/app/api/smooth/route.ts`** (UPDATED)
   - Accepts `apiKey` in request body
   - Passes to LLM client factory

8. **`src/app/api/settings/route.ts`** (UPDATED)
   - Accepts `apiKey` in request body for connection testing

## Architecture Overview

```
Frontend (React/Next.js)
├── Components
│   ├── MasterSlider — Weighted aggregate, bidirectional
│   ├── ComponentGroup — Accordion groups for component categories
│   ├── ComponentSlider — Individual slider with enable/disable
│   ├── ClauseDisplay — Real-time assembled clause
│   ├── RiskSignalPanel — Active interactions display
│   ├── ClauseInput — Paste/upload for analysis mode
│   └── SettingsDialog — LLM provider and API key config
├── Store (Zustand)
│   ├── useStore — Main app state (positions, enabled, mode)
│   └── useSettingsStore — LLM settings, API keys
├── Engine (client-side)
│   ├── calculator — Master position computation
│   ├── interactions — Interaction detection
│   └── assembler — Clause fragment assembly
└── API Routes (server-side)
    ├── /api/parse — LLM clause parsing
    ├── /api/smooth — LLM clause smoothing
    └── /api/settings — Provider status, connection test
```

## Known Issues / Future Work

### Potential Improvements

1. **Prompt Optimization for Local Models**
   - The parse prompt is very long (includes full taxonomy)
   - Can cause timeouts with slower local models
   - Consider: two-stage parsing, or sending taxonomy separately

2. **Clause Smoothing**
   - Currently not integrated into the main flow
   - Could be triggered automatically after assembly

3. **Export Features**
   - Basic clipboard export exists
   - Could add: Word doc export, PDF export, JSON config export

4. **Presets UI**
   - Data exists in `presets.json`
   - UI for loading/saving presets not fully implemented

5. **Jurisdiction Warnings**
   - Data structure exists but jurisdiction selector UI not complete

### Bug Fixes Applied

- ✅ Fixed: Provider settings not passed to API routes (was defaulting to Anthropic)
- ✅ Fixed: No visual feedback during analysis (added progress overlay)
- ✅ Fixed: No way to cancel long-running requests (added cancel button)
- ✅ Fixed: No timeout warnings (added 60s and 120s thresholds)
- ✅ Fixed: API keys only via .env (added browser storage)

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

# Run tests
npm test
```

## Testing the Application

1. **Start the dev server**: `npm run dev`

2. **Configure LLM Provider**:
   - Click "Settings" button in header
   - Select a provider (Anthropic, OpenAI, Ollama, etc.)
   - For cloud providers: enter API key and click Save
   - For Ollama: ensure Ollama is running locally
   - Click "Test Connection" to verify

3. **Draft Mode**:
   - Adjust sliders to change clause positions
   - Watch the clause text update in real-time
   - Check Risk Signal Panel for interaction alerts

4. **Analysis Mode**:
   - Paste an indemnification clause in the text area
   - Click "Analyze Clause"
   - Watch the progress overlay
   - Sliders will be set to match the parsed clause

## File Locations

| Purpose | Location |
|---------|----------|
| Main entry point | `src/app/page.tsx` |
| Component definitions | `src/data/components.json` |
| Interaction definitions | `src/data/interactions.json` |
| Main store | `src/store/useStore.ts` |
| Settings store | `src/store/useSettingsStore.ts` |
| LLM clients | `src/lib/llm/*.ts` |
| API routes | `src/app/api/*/route.ts` |
| Secure storage | `src/lib/secureStorage.ts` |
| Type definitions | `src/types/index.ts` |

## Context from CLAUDE.md

The `CLAUDE.md` file in the project root contains comprehensive documentation including:
- Project identity and goals
- Complete architecture diagram
- Core concepts (components, interactions, master slider)
- LLM provider configuration
- File structure
- Technical decisions

Always read `CLAUDE.md` first when starting work on this project.
