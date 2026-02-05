# Development Plan — Indemnification Architect

## Overview

Build a production-grade web application that allows users to (1) parametrically draft indemnification clauses by adjusting component sliders, and (2) analyze existing indemnification clauses by pasting them in for automated parsing and visualization.

The application has two primary modes:

**Drafting Mode** — All components enabled at balanced center positions. User adjusts sliders to build a clause from scratch. Output generated in real time.

**Analysis Mode** — User pastes or uploads an existing indemnification clause. LLM parses the clause and maps it to component positions. Components present in the clause are enabled with their parsed positions; components absent from the clause are disabled (greyed out). User can then modify the parsed clause: adjust sliders to change existing terms, check boxes to add components, uncheck boxes to remove components. All changes dynamically update the output clause.

---

## Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | Next.js 14+ (App Router) | SSR, API routes for LLM proxy, file-system routing |
| Language | TypeScript (strict mode) | Type safety critical for the component data model |
| State | Zustand | Lightweight, supports computed values, good devtools |
| Styling | Tailwind CSS | Utility-first, dark-mode-first |
| Animation | Framer Motion | Spring physics for sliders, layout transitions |
| UI Primitives | Radix UI | Accessible accordion, tooltip, dialog, slider |
| LLM | Anthropic API (Claude Sonnet) | Clause smoothing and clause parsing |
| Export | docx (npm package) | Word document generation |
| Testing | Vitest + Testing Library + Playwright | Unit, component, E2E |
| Deployment | Vercel | Optimal for Next.js |

---

## Phase 1: Data Layer & Type System

**Goal:** Convert the knowledge base into structured, validated JSON data files and TypeScript types that the entire application builds on.

### Deliverables

**1.1 TypeScript Types** (`src/types/index.ts`)

```typescript
// Core types that every other module depends on

export type Severity = 'green' | 'yellow' | 'red';
export type ComponentCategory = 'core' | 'ip' | 'procedure' | 'limitation' | 'supporting';
export type Operator = '<=' | '>=' | '==' | '!=';

export interface Position {
  index: number;
  label: string;
  shortLabel: string;           // ≤40 chars, for compact display
  clauseFragment: string;       // Legal text for this position
  partyAImpact: string;         // Plain language impact on Party A
  partyBImpact: string;         // Plain language impact on Party B
  escapeHatchRisk: Severity;
  escapeHatchNote: string;
  jurisdictionalNotes?: string;
  interactionIds: string[];     // IDs of interactions this position participates in
}

export interface Component {
  id: string;
  name: string;
  weight: number;               // 0-1, all weights sum to 1.00
  description: string;          // 2-3 sentence explanation
  category: ComponentCategory;
  parentId: string | null;      // Non-null for IP sub-components (parent = 'ip')
  positions: Position[];
  defaultPosition: number;      // Index of the "balanced" starting position
}

export interface TriggerCondition {
  type: 'AND' | 'OR';
  conditions: {
    componentId: string;
    operator: Operator;
    value: number;
  }[];
}

export interface Interaction {
  id: string;
  title: string;
  severity: Severity;
  componentIds: string[];       // Components involved in this interaction
  triggerCondition: TriggerCondition;
  explanation: string;          // Plain language explanation of the risk
  recommendation: string;       // What to do about it
}

export interface ClauseSection {
  id: string;
  title: string;
  templateKey: string;          // Key into clause template
  requiredComponents: string[]; // Component IDs that must be enabled for this section
  subsections: ClauseSubsection[];
}

export interface ClauseSubsection {
  id: string;
  title: string;
  template: string;             // Template string with {{componentId}} placeholders
  sourceComponents: string[];
}

// State types

export interface ComponentState {
  enabled: boolean;             // Whether this component is active in the clause
  position: number;             // Current slider position index
  confidence?: number;          // 0-1, set by parser in Analysis Mode
  parsedExcerpt?: string;       // The text from the original clause that maps to this component
}

export interface AppState {
  mode: 'drafting' | 'analysis';
  componentStates: Record<string, ComponentState>;
  originalClause: string | null;          // The pasted clause (Analysis Mode)
  parsedResult: ParsedClauseResult | null;
  activeInteractions: Interaction[];
  masterPosition: number;                  // Computed 0-100
  assembledClause: string;                 // Raw fragment assembly
  smoothedClause: string | null;           // LLM-smoothed version
  smoothingInProgress: boolean;
}

export interface ParsedClauseResult {
  components: Record<string, {
    enabled: boolean;
    position: number;
    confidence: number;         // 0-1 confidence in the parsing
    excerpt: string;            // The text from the original clause
    reasoning: string;          // Why this position was chosen
  }>;
  overallBalance: number;       // 0-100 computed from parsed positions
  warnings: string[];           // Any parsing ambiguities
  unmappedText: string[];       // Clause text that didn't map to any component
}
```

**1.2 Component Data** (`src/data/components.json`)

Convert all 23 components from the knowledge base into JSON matching the `Component` interface. Every component must have:
- Complete position arrays with all fields populated
- Accurate clause fragments that can be assembled into a valid provision
- Party A and Party B impact text that is specific and actionable (not vague)
- Correct interaction IDs cross-referencing interactions.json

**1.3 Interaction Data** (`src/data/interactions.json`)

Convert all 18 interactions from the knowledge base into JSON matching the `Interaction` interface. Every interaction must have:
- Machine-evaluable trigger conditions
- Clear explanation text
- Actionable recommendation

**1.4 Clause Templates** (`src/data/clauseTemplates.json`)

Section structure, subsection templates with `{{componentId}}` placeholders, conjunction rules, defined term registry.

**1.5 Presets** (`src/data/presets.json`)

Contract type presets (Commercial/SaaS, Construction, Professional Services, Licensing, M&A) with default positions for each component.

**1.6 Data Validation Script**

A script that:
- Confirms all component weights sum to 1.00
- Confirms all interaction trigger conditions reference valid component IDs
- Confirms all position interactionIds reference valid interaction IDs
- Confirms clause template placeholders reference valid component IDs
- Confirms all components have defaultPosition within valid range
- Reports any missing or empty required fields

### Acceptance Criteria
- [ ] All 23 components fully defined with complete position arrays
- [ ] All 18 interactions fully defined with evaluable trigger conditions
- [ ] Clause templates cover all section types
- [ ] Validation script passes with zero errors
- [ ] TypeScript compiles with strict mode, zero errors

---

## Phase 2: Core UI — Component Sliders and Layout

**Goal:** Build the visual component system — the slider UI, grouping, expand/collapse, and the basic layout shell.

### Deliverables

**2.1 Layout Shell**

- Dark-first design (charcoal/slate palette, not pure black)
- Three-column desktop layout: Component Sliders (left, 40%) | Clause Display (center, 40%) | Risk Signals (right, 20%)
- Sticky header with: app title, mode toggle (Drafting/Analysis), master slider
- Mobile: stack vertically (sliders → clause → signals)

**2.2 Mode Toggle** (`ModeToggle.tsx`)

- Toggle between "Draft" and "Analyze" modes
- Drafting Mode: shows sliders at center, clause generates from scratch
- Analysis Mode: shows clause input area, sliders set from parsed clause
- Smooth transition animation between modes

**2.3 Component Slider** (`ComponentSlider.tsx`)

Each slider has:
- **Enable/disable checkbox** — toggles `componentState.enabled`
  - When enabled: slider is interactive, colored, weighted in master calculation
  - When disabled: slider is greyed out, non-interactive (unless user clicks checkbox to enable), excluded from master calculation and clause output
- **Component name** and **current position short label**
- **Risk badge** (green/yellow/red circle) showing highest risk from this component's current position + any active interactions
- **Interaction count badge** showing number of active interactions involving this component
- **Expandable detail panel** containing:
  - Full description
  - Visual slider with discrete tick marks (one per position)
  - Hoverable tick marks showing position label preview
  - Impact panels: "Party A" and "Party B" cards with position-specific impact text
  - Escape hatch analysis (if risk is yellow or red)
  - Active interaction alerts involving this component

**2.4 Component Groups** (`ComponentGroup.tsx`)

Sliders grouped by category with collapsible headers:
1. **Core Obligations** — obligation, triggers, scope, directionality
2. **IP Indemnification** — 7 IP sub-components (nested accordion)
3. **Procedure & Control** — notice, defenseControl, settlementConsent
4. **Limitations** — cap, survival, exclusivity
5. **Supporting Provisions** — coveredPersons, contributoryFault, mitigate, insurance, subrogation

**2.5 IP Section** (`IPSection.tsx`)

Special treatment for IP:
- Parent accordion for the IP group
- 7 nested sub-component sliders
- **IP Coverage Map** — visual grid showing IP types × coverage dimensions
- IP-specific interaction alerts

### Acceptance Criteria
- [ ] All 23 component sliders render with correct positions
- [ ] Enable/disable checkboxes toggle greyed-out state
- [ ] Expand/collapse works for groups and individual sliders
- [ ] Impact panels show position-specific text
- [ ] Risk badges reflect current position's escape hatch risk
- [ ] Layout is responsive (desktop three-column, mobile stacked)

---

## Phase 3: Computation Engine

**Goal:** Build the pure-function computation layer that drives all dynamic behavior.

### Deliverables

**3.1 Master Position Calculator** (`engine/calculator.ts`)

```typescript
export function calculateMasterPosition(
  states: Record<string, ComponentState>,
  components: Component[]
): number
```

- Only includes enabled components
- Redistributes weights proportionally when components are disabled
- Returns 0-100 (0 = fully Party A, 100 = fully Party B)

**3.2 Bidirectional Slider Adjustment** (`engine/calculator.ts`)

```typescript
export function adjustSubSliders(
  targetMasterPos: number,
  currentStates: Record<string, ComponentState>,
  components: Component[]
): Record<string, ComponentState>
```

- Only adjusts enabled components
- Distributes delta proportionally to weight × available movement
- Clamps to valid ranges
- Returns new states (immutable)

**3.3 Interaction Detection Engine** (`engine/interactions.ts`)

```typescript
export function detectInteractions(
  states: Record<string, ComponentState>,
  interactions: Interaction[]
): Interaction[]
```

- Evaluates trigger conditions against current states
- Only considers enabled components
- Returns active interactions sorted by severity (red first)

**3.4 Fragment Assembly Engine** (`engine/assembler.ts`)

```typescript
export function assembleClause(
  states: Record<string, ComponentState>,
  components: Component[],
  templates: ClauseSection[]
): AssembledClause
```

- Collects clause fragments from enabled components at their current positions
- Resolves template placeholders
- Skips sections where all required components are disabled
- Assigns section numbers
- Resolves cross-references
- Returns structured clause with section metadata + raw text

**3.5 Weight Redistribution** (`engine/calculator.ts`)

```typescript
export function getEffectiveWeights(
  states: Record<string, ComponentState>,
  components: Component[]
): Record<string, number>
```

- When a component is disabled, its weight is redistributed proportionally across enabled components
- Effective weights always sum to 1.00 (or 0 if all disabled)

### Acceptance Criteria
- [ ] Calculator correctly computes master position for various state combinations
- [ ] Bidirectional adjustment moves sub-sliders without exceeding bounds
- [ ] Weight redistribution maintains sum of 1.00
- [ ] Interaction engine correctly detects all 18 interaction patterns
- [ ] Interaction engine ignores disabled components
- [ ] Assembler produces valid clause text with correct section numbering
- [ ] Assembler gracefully handles disabled components (omits their sections)
- [ ] All functions are pure (no side effects) with comprehensive unit tests

---

## Phase 4: State Management and Wiring

**Goal:** Connect the computation engine to the UI through reactive state management.

### Deliverables

**4.1 Zustand Store** (`store/useStore.ts`)

Central store containing:
- `mode`: 'drafting' | 'analysis'
- `componentStates`: Record of all component enabled/position states
- `originalClause`: string | null (Analysis Mode)
- `parsedResult`: ParsedClauseResult | null
- Computed values (derived in selectors):
  - `masterPosition` — from calculator
  - `activeInteractions` — from interaction engine
  - `assembledClause` — from assembler
  - `effectiveWeights` — from weight redistribution

Actions:
- `setMode(mode)` — switch between drafting/analysis
- `setComponentPosition(id, position)` — move a slider
- `setComponentEnabled(id, enabled)` — toggle checkbox
- `setMasterPosition(position)` — bidirectional master slider
- `loadPreset(presetId)` — load a contract type preset
- `loadParsedResult(result)` — hydrate sliders from parsed clause
- `resetToDefaults()` — reset all sliders to center

**4.2 Real-Time Reactivity**

- Slider move → state update → recompute master position → recompute interactions → reassemble clause
- All computation is synchronous and fast (<10ms)
- LLM smoothing is async, debounced, and optional

**4.3 Master Slider Wiring**

- Master slider displays computed value
- Dragging master slider calls `adjustSubSliders` and updates all enabled component states
- Visual: master slider thumb animates smoothly; sub-sliders animate to new positions

**4.4 Clause Display Wiring** (`ClauseDisplay.tsx`)

- Displays assembled clause text immediately on any state change
- Each clause segment is a `<span>` with `data-component-id` attribute
- Hover over segment → highlight corresponding slider (and vice versa)
- Copy button: plain text to clipboard
- Smoothed text overlays raw text when available (with subtle indicator)

**4.5 Risk Signal Panel Wiring** (`RiskSignalPanel.tsx`)

- Displays active interactions from store
- Sorted by severity
- Each interaction is expandable (title → full explanation)
- Click on interaction → scroll to and highlight affected component sliders
- Badge count in header

### Acceptance Criteria
- [ ] Moving any slider updates master position within one render cycle
- [ ] Toggling enable/disable correctly recalculates weights and master position
- [ ] Master slider bidirectional adjustment works smoothly
- [ ] Clause display updates in real time
- [ ] Clause segments are correctly linked to component sliders
- [ ] Risk signals update when sliders cross interaction thresholds
- [ ] All transitions animate smoothly (no jarring jumps)

---

## Phase 5: LLM Integration — Smoothing

**Goal:** Add LLM-powered clause smoothing that produces professional-grade legal drafting from the assembled fragments.

### Deliverables

**5.1 API Route — Smooth** (`app/api/smooth/route.ts`)

- Receives: assembled clause fragments + template structure + defined terms
- Calls Anthropic API (Claude Sonnet) with drafting prompt
- Returns: smoothed clause text
- Error handling: return error status, frontend falls back to raw assembly

**5.2 Smoothing Prompt**

System prompt instructs the model to:
- Maintain exact legal substance of every fragment
- Ensure grammatical flow and professional drafting style
- Use consistent defined terms
- Use gender-neutral language
- Number sections per the provided structure
- Flag any logical inconsistencies in comments

**5.3 Caching**

- Cache key = deterministic hash of all enabled component positions (sorted)
- Cache store: in-memory Map (server-side) for prototype; Redis for production
- TTL: indefinite (positions → clause is deterministic)
- Pre-warm cache with common configurations on startup

**5.4 Debouncing**

- 800ms debounce after last slider interaction before triggering LLM call
- During debounce: show raw assembled clause
- When smoothed result arrives: crossfade from raw to smoothed
- Visual indicator: subtle "polishing..." shimmer while LLM is working

**5.5 Validation Pipeline**

After receiving smoothed text:
- Verify all enabled components' fragments appear (fuzzy match)
- Verify section structure matches template
- If validation fails: log warning, display raw assembly with note

### Acceptance Criteria
- [ ] Smoothed clause reads as professional legal drafting
- [ ] No substantive legal terms added or removed by smoothing
- [ ] Caching prevents redundant API calls
- [ ] Debouncing prevents API spam during rapid slider adjustments
- [ ] Fallback to raw assembly works when API is unavailable
- [ ] Visual transition from raw → smoothed is smooth

---

## Phase 6: LLM Integration — Clause Parsing (Analysis Mode)

**Goal:** Build the "paste your clause" feature that parses existing indemnification provisions and maps them to component positions.

### Deliverables

**6.1 Clause Input** (`ClauseInput.tsx`)

- Textarea for pasting clause text (primary input)
- Optional: file upload (.txt, .docx) with text extraction
- "Analyze" button triggers parsing
- Loading state with progress indicator
- Character count and basic validation (minimum length, looks like legal text)

**6.2 API Route — Parse** (`app/api/parse/route.ts`)

- Receives: raw clause text
- Calls Anthropic API with parsing prompt
- Returns: `ParsedClauseResult` (component mapping + confidence scores)

**6.3 Parsing Prompt**

System prompt instructs the model to:
- Read the indemnification clause carefully
- For each of the 23 components, determine:
  - Whether the component is present in the clause (`enabled`)
  - Which position best matches the clause language (`position`)
  - Confidence in the mapping (`confidence`: 0-1)
  - The specific text that maps to this component (`excerpt`)
  - Reasoning for the position choice (`reasoning`)
- Flag any ambiguities or provisions that don't map cleanly
- Identify any text that doesn't correspond to any component (`unmappedText`)

The prompt includes the complete component taxonomy (all positions with labels and fragments) as reference material for the model.

**6.4 Slider Hydration**

When parsed result is received:
- Set mode to 'analysis'
- For each component in the parsed result:
  - Set `enabled` to the parsed value
  - Set `position` to the parsed value
  - Store `confidence` and `parsedExcerpt`
- Components not mentioned in parsed result → `enabled: false`
- Trigger full state recomputation (master position, interactions, clause assembly)

**6.5 Confidence Indicators**

- Components with confidence ≥ 0.8: normal display
- Components with confidence 0.5-0.8: amber border, hover shows reasoning
- Components with confidence < 0.5: dashed border, hover shows "Low confidence — manual review recommended" + reasoning

**6.6 Comparison View**

Side-by-side display:
- Left: Original clause text (as pasted)
- Right: Generated clause from parsed positions
- Differences highlighted (visual diff)
- When user modifies a slider: right side updates, differences with original re-highlighted

**6.7 Modification Workflow**

After parsing, the user can:
- **Adjust a slider** → changes an existing component's position → clause output updates dynamically → comparison view shows the diff from original
- **Check a box** (enable a greyed-out component) → adds that component to the clause at the default center position → slider becomes active → clause output updates with the new section
- **Uncheck a box** (disable an active component) → removes that component from the clause → slider greys out → clause output updates without that section
- **Move the master slider** → adjusts all enabled sliders proportionally → clause output updates → comparison view shows cumulative diff

### Acceptance Criteria
- [ ] Pasting a standard indemnification clause produces accurate component mappings
- [ ] Confidence scores correctly identify ambiguous or unusual provisions
- [ ] Components absent from the clause are correctly identified as disabled
- [ ] Enabling a disabled component adds it to the clause at default position
- [ ] Disabling an enabled component removes it from the clause
- [ ] Modifying sliders after parsing updates the clause dynamically
- [ ] Comparison view correctly highlights differences from original
- [ ] Master slider reflects the balance of the parsed clause
- [ ] Unmapped text is surfaced to the user

---

## Phase 7: Export System

**Goal:** Give users multiple ways to export the generated clause.

### Deliverables

**7.1 Copy to Clipboard**
- Plain text (for email, chat)
- Rich text (for Word, Google Docs — preserves section numbering and formatting)

**7.2 Download**
- `.txt` — plain text with section headers
- `.docx` — formatted Word document using the docx npm package
- All exports include: "[DRAFT — Not Reviewed by Counsel]" watermark

**7.3 Export Configuration**
- Export component positions as JSON (for sharing or later import)
- Import configuration from JSON (loads positions into sliders)

**7.4 Summary Export**
- One-page summary: key terms, risk signals, balance assessment
- Format: markdown or PDF

### Acceptance Criteria
- [ ] Clipboard copy produces clean, pasteable text
- [ ] .docx export opens correctly in Word and Google Docs
- [ ] Draft watermark is present in all exports
- [ ] Configuration JSON can be round-tripped (export → import → same state)

---

## Phase 8: Polish & Advanced Features

**Goal:** Production-quality polish, accessibility, and advanced features.

### Deliverables

**8.1 Accessibility**
- Full keyboard navigation (Tab through components, Arrow keys for sliders)
- Screen reader: ARIA labels, live regions for dynamic updates
- Color contrast: WCAG 2.1 AA minimum
- Reduced motion: respect `prefers-reduced-motion`

**8.2 Presets**
- Contract type presets: Commercial/SaaS, Construction, Services, Licensing, M&A
- Built-in named presets: "Party A Aggressive", "Balanced", "Party B Aggressive"
- Custom preset save/load

**8.3 Jurisdiction Selector**
- Dropdown: select US state(s)
- Activates anti-indemnity statute warnings for construction contracts
- Flags potentially unenforceable positions

**8.4 Hover Cross-Linking**
- Hover over a clause segment → highlight corresponding slider
- Hover over a slider → highlight corresponding clause segment
- Visual connection line or glow effect

**8.5 Performance**
- Target: <100ms from slider move to visual update
- Memoize computation functions
- Virtual scroll for component list if needed
- Progressive render: IP sub-components only when expanded

**8.6 Legal Disclaimers**
- Footer: "This tool generates draft language for informational and educational purposes..."
- Export watermark: "[DRAFT — Not Reviewed by Counsel]"
- No attorney-client relationship disclaimer

### Acceptance Criteria
- [ ] Keyboard-navigable end-to-end
- [ ] Screen reader can describe all interactive elements
- [ ] Slider updates render in <100ms
- [ ] Presets correctly set all component positions
- [ ] Jurisdiction warnings appear for relevant contract types

---

## Testing Strategy

### Unit Tests (Vitest)
- `engine/calculator.ts` — master position for various states, weight redistribution, bidirectional adjustment
- `engine/interactions.ts` — each of the 18 interactions triggers correctly, disabled components ignored
- `engine/assembler.ts` — clause output for various states, section omission for disabled components

### Component Tests (Testing Library)
- ComponentSlider: enable/disable, position change, impact panel display
- MasterSlider: computed position display, drag interaction
- ClauseDisplay: text updates, segment highlighting
- RiskSignalPanel: interaction display, severity sorting

### E2E Tests (Playwright)
- Full drafting flow: adjust sliders → verify clause → export
- Full analysis flow: paste clause → verify parsing → modify → export
- Preset loading → verify positions → verify clause
- Mode switching → verify state preservation

### Data Validation Tests
- Component weights sum to 1.00
- All interaction triggers reference valid components
- All clause templates resolve with valid component IDs
- All cross-references in position data are valid
