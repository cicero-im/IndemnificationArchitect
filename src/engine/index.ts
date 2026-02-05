/**
 * Engine Module - Computation layer for Indemnification Architect
 *
 * Exports all pure functions for:
 * - Master position calculation
 * - Weight redistribution
 * - Bidirectional slider adjustment
 * - Interaction detection
 * - Clause assembly
 */

// Calculator functions
export {
  normalizePosition,
  denormalizePosition,
  getEffectiveWeights,
  calculateMasterPosition,
  adjustSubSliders,
  initializeComponentStates,
  getBalanceSummary,
} from './calculator';

// Interaction detection functions
export {
  evaluateConditionClause,
  evaluateTriggerCondition,
  detectInteractions,
  getComponentRiskLevel,
  getComponentInteractionCount,
  groupInteractionsByComponent,
  getRiskSummary,
  previewPositionChange,
} from './interactions';

// Clause assembly functions
export {
  getClauseFragment,
  resolveTemplate,
  shouldIncludeSection,
  subsectionHasContent,
  assembleClause,
  generateConfigHash,
  getComponentClauseSegments,
  validateSmoothedClause,
} from './assembler';
