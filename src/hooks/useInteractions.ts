'use client';

import { useMemo } from 'react';
import interactionsData from '@/data/interactions.json';
import type { Interaction, Severity } from '@/types';

/**
 * Hook to access all interaction definitions
 */
export function useInteractionDefinitions(): Interaction[] {
  return interactionsData as Interaction[];
}

/**
 * Hook to get an interaction by ID
 */
export function useInteractionDefinition(id: string): Interaction | undefined {
  const interactions = useInteractionDefinitions();
  return useMemo(
    () => interactions.find((i) => i.id === id),
    [interactions, id]
  );
}

/**
 * Hook to get interactions grouped by severity
 */
export function useInteractionsBySeverity(): Record<Severity, Interaction[]> {
  const interactions = useInteractionDefinitions();

  return useMemo(() => {
    const grouped: Record<Severity, Interaction[]> = {
      red: [],
      yellow: [],
      green: [],
    };

    for (const interaction of interactions) {
      grouped[interaction.severity].push(interaction);
    }

    return grouped;
  }, [interactions]);
}

/**
 * Hook to get interactions involving a specific component
 */
export function useComponentInteractions(componentId: string): Interaction[] {
  const interactions = useInteractionDefinitions();

  return useMemo(
    () => interactions.filter((i) => i.componentIds.includes(componentId)),
    [interactions, componentId]
  );
}
