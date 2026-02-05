/**
 * Interaction Detection Engine
 *
 * Monitors component positions and detects when specific combinations
 * create risk conditions. Each interaction has a machine-evaluable
 * trigger condition that is evaluated against current states.
 */

import type {
  Interaction,
  TriggerCondition,
  ConditionClause,
  ComponentState,
  Severity,
} from '../types';

/**
 * Evaluates a single condition clause against the current component states.
 * Only enabled components are considered - disabled components return false
 * for any condition involving them.
 */
export function evaluateConditionClause(
  clause: ConditionClause,
  states: Record<string, ComponentState>
): boolean {
  const state = states[clause.componentId];

  // If component is not found or disabled, condition is not met
  if (!state || !state.enabled) {
    return false;
  }

  const position = state.position;

  switch (clause.operator) {
    case '<=':
      return position <= clause.value;
    case '>=':
      return position >= clause.value;
    case '==':
      return position === clause.value;
    case '!=':
      return position !== clause.value;
    default:
      return false;
  }
}

/**
 * Evaluates a complete trigger condition (AND/OR of clauses).
 */
export function evaluateTriggerCondition(
  condition: TriggerCondition,
  states: Record<string, ComponentState>
): boolean {
  if (condition.type === 'AND') {
    // All conditions must be true
    return condition.conditions.every(clause =>
      evaluateConditionClause(clause, states)
    );
  } else {
    // At least one condition must be true
    return condition.conditions.some(clause =>
      evaluateConditionClause(clause, states)
    );
  }
}

/**
 * Detects all active interactions given the current component states.
 * Returns interactions sorted by severity (red first, then yellow, then green).
 */
export function detectInteractions(
  states: Record<string, ComponentState>,
  interactions: Interaction[]
): Interaction[] {
  const activeInteractions: Interaction[] = [];

  for (const interaction of interactions) {
    if (evaluateTriggerCondition(interaction.triggerCondition, states)) {
      activeInteractions.push(interaction);
    }
  }

  // Sort by severity (red > yellow > green)
  const severityOrder: Record<Severity, number> = {
    red: 0,
    yellow: 1,
    green: 2,
  };

  activeInteractions.sort((a, b) => {
    return severityOrder[a.severity] - severityOrder[b.severity];
  });

  return activeInteractions;
}

/**
 * Gets the highest severity level among active interactions for a specific component.
 * Used to display risk badges on individual component sliders.
 */
export function getComponentRiskLevel(
  componentId: string,
  activeInteractions: Interaction[]
): Severity {
  const componentInteractions = activeInteractions.filter(
    i => i.componentIds.includes(componentId)
  );

  if (componentInteractions.length === 0) {
    return 'green';
  }

  // Return highest severity
  if (componentInteractions.some(i => i.severity === 'red')) {
    return 'red';
  }
  if (componentInteractions.some(i => i.severity === 'yellow')) {
    return 'yellow';
  }
  return 'green';
}

/**
 * Gets the count of active interactions for a specific component.
 */
export function getComponentInteractionCount(
  componentId: string,
  activeInteractions: Interaction[]
): number {
  return activeInteractions.filter(
    i => i.componentIds.includes(componentId)
  ).length;
}

/**
 * Groups interactions by their involved components for display purposes.
 */
export function groupInteractionsByComponent(
  interactions: Interaction[]
): Record<string, Interaction[]> {
  const grouped: Record<string, Interaction[]> = {};

  for (const interaction of interactions) {
    for (const componentId of interaction.componentIds) {
      if (!grouped[componentId]) {
        grouped[componentId] = [];
      }
      grouped[componentId].push(interaction);
    }
  }

  return grouped;
}

/**
 * Gets a summary of risk levels across all active interactions.
 */
export function getRiskSummary(activeInteractions: Interaction[]): {
  total: number;
  red: number;
  yellow: number;
  green: number;
  highestSeverity: Severity | null;
} {
  const counts = {
    total: activeInteractions.length,
    red: activeInteractions.filter(i => i.severity === 'red').length,
    yellow: activeInteractions.filter(i => i.severity === 'yellow').length,
    green: activeInteractions.filter(i => i.severity === 'green').length,
  };

  let highestSeverity: Severity | null = null;
  if (counts.red > 0) highestSeverity = 'red';
  else if (counts.yellow > 0) highestSeverity = 'yellow';
  else if (counts.green > 0) highestSeverity = 'green';

  return {
    ...counts,
    highestSeverity,
  };
}

/**
 * Checks if changing a component's position would trigger or resolve any interactions.
 * Useful for preview/warning purposes.
 */
export function previewPositionChange(
  componentId: string,
  newPosition: number,
  currentStates: Record<string, ComponentState>,
  interactions: Interaction[]
): {
  newlyTriggered: Interaction[];
  newlyResolved: Interaction[];
} {
  const currentActiveInteractions = detectInteractions(currentStates, interactions);

  // Create hypothetical states with the new position
  const newStates = {
    ...currentStates,
    [componentId]: {
      ...currentStates[componentId],
      position: newPosition,
    },
  };

  const newActiveInteractions = detectInteractions(newStates, interactions);

  const currentIds = new Set(currentActiveInteractions.map(i => i.id));
  const newIds = new Set(newActiveInteractions.map(i => i.id));

  const newlyTriggered = newActiveInteractions.filter(i => !currentIds.has(i.id));
  const newlyResolved = currentActiveInteractions.filter(i => !newIds.has(i.id));

  return { newlyTriggered, newlyResolved };
}
