/**
 * Master Position Calculator
 *
 * Computes the weighted aggregate position across all enabled components,
 * handles weight redistribution when components are disabled, and provides
 * bidirectional slider adjustment when the master slider is moved.
 */

import type { Component, ComponentState } from '../types';

/**
 * Normalizes a position to a 0-100 scale.
 * Position 0 = 0 (Party A favorable)
 * Max position = 100 (Party B favorable)
 */
export function normalizePosition(position: number, maxPosition: number): number {
  if (maxPosition === 0) return 0;
  return (position / maxPosition) * 100;
}

/**
 * Denormalizes a 0-100 value back to a position index.
 */
export function denormalizePosition(normalizedValue: number, maxPosition: number): number {
  if (maxPosition === 0) return 0;
  return Math.round((normalizedValue / 100) * maxPosition);
}

/**
 * Calculates effective weights for each component.
 * When a component is disabled, its weight is redistributed
 * proportionally across enabled components.
 *
 * @returns Record of componentId -> effective weight (0-1)
 */
export function getEffectiveWeights(
  states: Record<string, ComponentState>,
  components: Component[]
): Record<string, number> {
  const enabledComponents = components.filter(c => states[c.id]?.enabled);
  const totalEnabledWeight = enabledComponents.reduce((sum, c) => sum + c.weight, 0);

  if (totalEnabledWeight === 0) {
    // All disabled - return zeros
    return Object.fromEntries(components.map(c => [c.id, 0]));
  }

  // Redistribute weights proportionally
  const effectiveWeights: Record<string, number> = {};
  for (const component of components) {
    if (states[component.id]?.enabled) {
      effectiveWeights[component.id] = component.weight / totalEnabledWeight;
    } else {
      effectiveWeights[component.id] = 0;
    }
  }

  return effectiveWeights;
}

/**
 * Calculates the master position (0-100) based on all enabled component positions.
 *
 * Master Position = Σ (normalizedPosition × effectiveWeight)
 *
 * @returns Master position from 0 (fully Party A) to 100 (fully Party B)
 */
export function calculateMasterPosition(
  states: Record<string, ComponentState>,
  components: Component[]
): number {
  const effectiveWeights = getEffectiveWeights(states, components);

  let weightedSum = 0;

  for (const component of components) {
    const state = states[component.id];
    const weight = effectiveWeights[component.id];

    if (state?.enabled && weight > 0) {
      const maxPosition = component.positions.length - 1;
      const normalizedPos = normalizePosition(state.position, maxPosition);
      weightedSum += normalizedPos * weight;
    }
  }

  return Math.round(weightedSum * 100) / 100;
}

/**
 * Adjusts all enabled sub-sliders to achieve a target master position.
 * Used when the user drags the master slider directly.
 *
 * Algorithm:
 * 1. Calculate current master position
 * 2. Compute delta from target
 * 3. Distribute delta proportionally to each slider's weight × available movement
 * 4. Clamp to valid ranges
 *
 * @returns New component states (immutable - does not modify input)
 */
export function adjustSubSliders(
  targetMasterPos: number,
  currentStates: Record<string, ComponentState>,
  components: Component[]
): Record<string, ComponentState> {
  // Create a mutable copy of states
  const newStates: Record<string, ComponentState> = {};
  for (const [id, state] of Object.entries(currentStates)) {
    newStates[id] = { ...state };
  }

  const currentMasterPos = calculateMasterPosition(currentStates, components);
  const delta = targetMasterPos - currentMasterPos;

  if (Math.abs(delta) < 0.01) {
    return newStates; // No meaningful change needed
  }

  const effectiveWeights = getEffectiveWeights(currentStates, components);
  const enabledComponents = components.filter(c => currentStates[c.id]?.enabled);

  if (enabledComponents.length === 0) {
    return newStates; // Nothing to adjust
  }

  // Calculate available movement for each component
  const movements: { componentId: string; availableMovement: number; weight: number }[] = [];

  for (const component of enabledComponents) {
    const state = currentStates[component.id];
    const maxPosition = component.positions.length - 1;
    const normalizedPos = normalizePosition(state.position, maxPosition);

    let availableMovement: number;
    if (delta > 0) {
      // Moving toward Party B (higher positions)
      availableMovement = 100 - normalizedPos;
    } else {
      // Moving toward Party A (lower positions)
      availableMovement = normalizedPos;
    }

    movements.push({
      componentId: component.id,
      availableMovement,
      weight: effectiveWeights[component.id],
    });
  }

  // Calculate total weighted available movement
  const totalWeightedAvailable = movements.reduce(
    (sum, m) => sum + m.availableMovement * m.weight,
    0
  );

  if (totalWeightedAvailable === 0) {
    return newStates; // Can't move any further
  }

  // Distribute delta proportionally
  for (const movement of movements) {
    const component = components.find(c => c.id === movement.componentId)!;
    const state = newStates[movement.componentId];
    const maxPosition = component.positions.length - 1;

    // Calculate this component's share of the delta
    const share = (movement.availableMovement * movement.weight) / totalWeightedAvailable;
    const componentDelta = delta * share;

    // Convert current position to normalized, apply delta, convert back
    const currentNormalized = normalizePosition(state.position, maxPosition);
    let newNormalized = currentNormalized + componentDelta;

    // Clamp to valid range
    newNormalized = Math.max(0, Math.min(100, newNormalized));

    // Convert back to position index
    const newPosition = denormalizePosition(newNormalized, maxPosition);

    newStates[movement.componentId] = {
      ...state,
      position: newPosition,
    };
  }

  return newStates;
}

/**
 * Initializes component states from component data.
 * All components start enabled at their default positions.
 */
export function initializeComponentStates(
  components: Component[]
): Record<string, ComponentState> {
  const states: Record<string, ComponentState> = {};

  for (const component of components) {
    states[component.id] = {
      enabled: true,
      position: component.defaultPosition,
    };
  }

  return states;
}

/**
 * Gets a summary of the current balance.
 */
export function getBalanceSummary(masterPosition: number): {
  label: string;
  description: string;
  bias: 'partyA' | 'balanced' | 'partyB';
} {
  if (masterPosition < 30) {
    return {
      label: 'Strongly Favors Party A',
      description: 'This clause provides maximum protection for Party A with significant exposure for Party B.',
      bias: 'partyA',
    };
  } else if (masterPosition < 45) {
    return {
      label: 'Moderately Favors Party A',
      description: 'This clause tilts toward Party A protection but maintains some balance.',
      bias: 'partyA',
    };
  } else if (masterPosition <= 55) {
    return {
      label: 'Balanced',
      description: 'This clause represents a relatively balanced allocation of risk between the parties.',
      bias: 'balanced',
    };
  } else if (masterPosition <= 70) {
    return {
      label: 'Moderately Favors Party B',
      description: 'This clause tilts toward Party B protection with reduced exposure.',
      bias: 'partyB',
    };
  } else {
    return {
      label: 'Strongly Favors Party B',
      description: 'This clause provides maximum protection for Party B with minimal obligations.',
      bias: 'partyB',
    };
  }
}
