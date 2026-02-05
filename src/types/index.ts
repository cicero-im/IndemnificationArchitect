/**
 * Indemnification Architect — Core Type Definitions
 *
 * These types define the complete data model for the application.
 * Every component, interaction, and state object conforms to these types.
 */

// ============================================================================
// Enums and Literals
// ============================================================================

export type Severity = 'green' | 'yellow' | 'red';

export type ComponentCategory =
  | 'core'        // Obligation, Triggers, Scope, Directionality
  | 'ip'          // IP sub-components (parent: ip)
  | 'procedure'   // Notice, Defense Control, Settlement Consent
  | 'limitation'  // Cap, Survival, Exclusivity
  | 'supporting'; // Covered Persons, Contributory Fault, Mitigate, Insurance, Subrogation

export type Operator = '<=' | '>=' | '==' | '!=';

export type AppMode = 'drafting' | 'analysis';

// ============================================================================
// Component Data Model
// ============================================================================

/**
 * A single position on a component's spectrum.
 * Position 0 is always most favorable to Party A.
 * Max position is always most favorable to Party B.
 */
export interface Position {
  /** Zero-based index */
  index: number;

  /** Full label for this position (e.g., "Defend, indemnify, and hold harmless") */
  label: string;

  /** Short label for compact display, ≤40 chars (e.g., "Defend + Indemnify + HH") */
  shortLabel: string;

  /** Legal text fragment that will be assembled into the clause */
  clauseFragment: string;

  /** Plain-language explanation of how this position affects Party A */
  partyAImpact: string;

  /** Plain-language explanation of how this position affects Party B */
  partyBImpact: string;

  /** Intrinsic risk level of this position independent of other components */
  escapeHatchRisk: Severity;

  /** Explanation of escape hatch risk, if any */
  escapeHatchNote: string;

  /** Jurisdictional enforceability notes, if applicable */
  jurisdictionalNotes?: string;

  /** IDs of interactions this position participates in */
  interactionIds: string[];
}

/**
 * A component of the indemnification clause.
 * There are 16 primary components and 7 IP sub-components.
 */
export interface Component {
  /** Unique identifier (e.g., "obligation", "ip.rightsCovered") */
  id: string;

  /** Display name (e.g., "Obligation Type") */
  name: string;

  /** Weight in master slider calculation, 0-1. All weights sum to 1.00. */
  weight: number;

  /** 2-3 sentence description of what this component controls */
  description: string;

  /** Category for UI grouping */
  category: ComponentCategory;

  /**
   * Parent component ID for sub-components.
   * IP sub-components have parentId = "ip".
   * Primary components have parentId = null.
   */
  parentId: string | null;

  /** Array of positions from Party A favorable (0) to Party B favorable (max) */
  positions: Position[];

  /** Index of the "balanced" starting position for Drafting Mode */
  defaultPosition: number;
}

// ============================================================================
// Interaction Data Model
// ============================================================================

/**
 * A condition that must be met for an interaction to trigger.
 * Conditions evaluate the current position of a specific component.
 */
export interface ConditionClause {
  /** Component ID to evaluate */
  componentId: string;

  /** Comparison operator */
  operator: Operator;

  /** Position index to compare against */
  value: number;
}

/**
 * Composite trigger condition combining multiple clauses.
 * AND = all conditions must be true.
 * OR = at least one condition must be true.
 */
export interface TriggerCondition {
  type: 'AND' | 'OR';
  conditions: ConditionClause[];
}

/**
 * A cross-component interaction that surfaces when specific
 * combinations of component positions create risk conditions.
 */
export interface Interaction {
  /** Unique identifier (e.g., "int_cap_bypass") */
  id: string;

  /** Short title (e.g., "Liability Cap Bypass") */
  title: string;

  /** Risk severity */
  severity: Severity;

  /** IDs of components involved in this interaction */
  componentIds: string[];

  /** Machine-evaluable trigger condition */
  triggerCondition: TriggerCondition;

  /** Plain-language explanation of the risk */
  explanation: string;

  /** Actionable recommendation for addressing the risk */
  recommendation: string;
}

// ============================================================================
// Clause Assembly Data Model
// ============================================================================

/**
 * Template for a subsection of the generated clause.
 * Contains placeholder references to component IDs.
 */
export interface ClauseSubsectionTemplate {
  /** Unique identifier */
  id: string;

  /** Subsection title (e.g., "IP Exclusions") */
  title: string;

  /**
   * Template string with {{componentId}} placeholders.
   * Placeholders are replaced with the clause fragment from the
   * component's current position.
   */
  template: string;

  /** Component IDs referenced in this template */
  sourceComponents: string[];
}

/**
 * Template for a section of the generated clause.
 * Sections are only included if their required components are enabled.
 */
export interface ClauseSectionTemplate {
  /** Unique identifier */
  id: string;

  /** Section title (e.g., "Intellectual Property Indemnification") */
  title: string;

  /** Component IDs that must be enabled for this section to appear */
  requiredComponents: string[];

  /** Subsection templates within this section */
  subsections: ClauseSubsectionTemplate[];
}

/**
 * The complete clause template structure.
 */
export interface ClauseTemplate {
  /** Ordered array of section templates */
  sections: ClauseSectionTemplate[];

  /** Defined terms used in the clause (term → definition) */
  definedTerms: Record<string, string>;

  /** Conjunction rules for combining fragments */
  conjunctionRules: Record<string, string>;
}

/**
 * An assembled clause ready for display or LLM smoothing.
 */
export interface AssembledClause {
  /** Structured sections with resolved text */
  sections: {
    id: string;
    title: string;
    sectionNumber: string;
    subsections: {
      id: string;
      title: string;
      text: string;
      sourceComponents: string[];
    }[];
  }[];

  /** Defined terms used in this specific assembly */
  definedTerms: { term: string; definition: string }[];

  /** Plain text of the full clause */
  rawText: string;

  /** Component states that produced this assembly */
  metadata: {
    positions: Record<string, { enabled: boolean; position: number }>;
    timestamp: string;
  };
}

// ============================================================================
// Application State
// ============================================================================

/**
 * State of a single component in the application.
 */
export interface ComponentState {
  /** Whether this component is active in the clause */
  enabled: boolean;

  /** Current slider position index */
  position: number;

  /** Confidence score from LLM parsing (0-1), only set in Analysis Mode */
  confidence?: number;

  /** Excerpt from original clause that maps to this component (Analysis Mode) */
  parsedExcerpt?: string;
}

/**
 * Result of LLM clause parsing in Analysis Mode.
 */
export interface ParsedClauseResult {
  /** Component mappings */
  components: Record<
    string,
    {
      enabled: boolean;
      position: number;
      confidence: number;
      excerpt: string;
      reasoning: string;
    }
  >;

  /** Computed balance from parsed positions (0-100) */
  overallBalance: number;

  /** Parsing ambiguities or warnings */
  warnings: string[];

  /** Clause text that didn't map to any component */
  unmappedText: string[];
}

/**
 * A preset configuration (contract type or named preset).
 */
export interface Preset {
  /** Unique identifier */
  id: string;

  /** Display name (e.g., "SaaS Vendor Standard") */
  name: string;

  /** Description of when to use this preset */
  description: string;

  /** Category for grouping */
  category: 'contractType' | 'named' | 'custom';

  /** Component positions for this preset */
  positions: Record<string, { enabled: boolean; position: number }>;
}

/**
 * Anti-indemnity statute data for a US state.
 */
export interface JurisdictionData {
  /** Two-letter state code */
  stateCode: string;

  /** Full state name */
  stateName: string;

  /** Whether the state has an anti-indemnity statute */
  hasAntiIndemnityStatute: boolean;

  /** Type of anti-indemnity protection */
  protectionLevel: 'none' | 'broad_only' | 'broad_and_intermediate' | 'all';

  /** Whether the statute applies to construction contracts only */
  constructionOnly: boolean;

  /** Whether the statute extends to additional insured coverage */
  extendsToInsurance: boolean;

  /** Statute citation */
  citation: string;

  /** Brief description of the statute's scope */
  description: string;

  /** Warning text to display when this jurisdiction is selected */
  warningText: string;
}

// ============================================================================
// Store Interface
// ============================================================================

/**
 * Complete application state managed by Zustand.
 */
export interface AppStore {
  // --- Core State ---
  mode: AppMode;
  componentStates: Record<string, ComponentState>;
  originalClause: string | null;
  parsedResult: ParsedClauseResult | null;

  // --- Computed State (derived in selectors) ---
  // masterPosition: number;
  // activeInteractions: Interaction[];
  // assembledClause: AssembledClause;
  // effectiveWeights: Record<string, number>;

  // --- Async State ---
  smoothedClause: string | null;
  smoothingInProgress: boolean;
  parsingInProgress: boolean;

  // --- Actions ---
  setMode: (mode: AppMode) => void;
  setComponentPosition: (componentId: string, position: number) => void;
  setComponentEnabled: (componentId: string, enabled: boolean) => void;
  setMasterPosition: (position: number) => void;
  loadPreset: (preset: Preset) => void;
  loadParsedResult: (result: ParsedClauseResult) => void;
  setOriginalClause: (clause: string) => void;
  resetToDefaults: () => void;
  setSmoothedClause: (clause: string | null) => void;
  setSmoothingInProgress: (inProgress: boolean) => void;
  setParsingInProgress: (inProgress: boolean) => void;
}
