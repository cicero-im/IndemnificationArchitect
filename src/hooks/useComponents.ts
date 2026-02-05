'use client';

import { useMemo } from 'react';
import componentsData from '@/data/components.json';
import type { Component, ComponentCategory } from '@/types';

/**
 * Hook to access all component definitions
 */
export function useComponents(): Component[] {
  return componentsData as Component[];
}

/**
 * Hook to get a single component by ID
 */
export function useComponent(id: string): Component | undefined {
  const components = useComponents();
  return useMemo(
    () => components.find((c) => c.id === id),
    [components, id]
  );
}

/**
 * Hook to get components grouped by category
 */
export function useComponentsByCategory(): Record<ComponentCategory, Component[]> {
  const components = useComponents();

  return useMemo(() => {
    const grouped: Record<ComponentCategory, Component[]> = {
      core: [],
      ip: [],
      procedure: [],
      limitation: [],
      supporting: [],
    };

    for (const component of components) {
      grouped[component.category].push(component);
    }

    return grouped;
  }, [components]);
}

/**
 * Hook to get primary (non-IP) components
 */
export function usePrimaryComponents(): Component[] {
  const components = useComponents();
  return useMemo(
    () => components.filter((c) => c.parentId === null),
    [components]
  );
}

/**
 * Hook to get IP sub-components
 */
export function useIPComponents(): Component[] {
  const components = useComponents();
  return useMemo(
    () => components.filter((c) => c.parentId === 'ip'),
    [components]
  );
}

/**
 * Get category display info
 */
export function getCategoryInfo(category: ComponentCategory): {
  name: string;
  description: string;
} {
  const info: Record<ComponentCategory, { name: string; description: string }> = {
    core: {
      name: 'Core Obligations',
      description: 'Fundamental elements defining the indemnification relationship',
    },
    ip: {
      name: 'IP Indemnification',
      description: 'Intellectual property-specific coverage and protections',
    },
    procedure: {
      name: 'Procedure & Control',
      description: 'Notice, defense, and settlement requirements',
    },
    limitation: {
      name: 'Limitations',
      description: 'Caps, survival periods, and remedy exclusivity',
    },
    supporting: {
      name: 'Supporting Provisions',
      description: 'Additional coverage and risk allocation terms',
    },
  };

  return info[category];
}
