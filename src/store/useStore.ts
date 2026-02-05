/**
 * Main Application Store
 *
 * Central Zustand store for all application state including:
 * - Mode (drafting/analysis)
 * - Component states (enabled, position)
 * - Parsed clause results (analysis mode)
 * - LLM-smoothed clause output
 */

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type {
  AppMode,
  ComponentState,
  ParsedClauseResult,
  Preset,
  Component,
  Interaction,
  AssembledClause,
} from '../types';
import {
  calculateMasterPosition,
  getEffectiveWeights,
  adjustSubSliders,
  initializeComponentStates,
  detectInteractions,
  assembleClause,
} from '../engine';

// Import data - these will be loaded at runtime
import componentsData from '../data/components.json';
import interactionsData from '../data/interactions.json';
import clauseTemplatesData from '../data/clauseTemplates.json';

const components = componentsData as Component[];
const interactions = interactionsData as Interaction[];

interface AppState {
  // Core state
  mode: AppMode;
  componentStates: Record<string, ComponentState>;
  originalClause: string | null;
  parsedResult: ParsedClauseResult | null;

  // Async state
  smoothedClause: string | null;
  smoothingInProgress: boolean;
  parsingInProgress: boolean;

  // Actions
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
  initializeStates: (states: Record<string, ComponentState>) => void;
}

// Create initial component states
const initialComponentStates = initializeComponentStates(components);

export const useStore = create<AppState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        mode: 'drafting',
        componentStates: initialComponentStates,
        originalClause: null,
        parsedResult: null,
        smoothedClause: null,
        smoothingInProgress: false,
        parsingInProgress: false,

        // Actions
        setMode: (mode) => {
          set({ mode });
          // Clear analysis-specific state when switching to drafting
          if (mode === 'drafting') {
            set({
              originalClause: null,
              parsedResult: null,
            });
          }
        },

        setComponentPosition: (componentId, position) => {
          set((state) => ({
            componentStates: {
              ...state.componentStates,
              [componentId]: {
                ...state.componentStates[componentId],
                position,
              },
            },
            // Clear smoothed clause when state changes
            smoothedClause: null,
          }));
        },

        setComponentEnabled: (componentId, enabled) => {
          set((state) => ({
            componentStates: {
              ...state.componentStates,
              [componentId]: {
                ...state.componentStates[componentId],
                enabled,
              },
            },
            // Clear smoothed clause when state changes
            smoothedClause: null,
          }));
        },

        setMasterPosition: (targetPosition) => {
          const currentStates = get().componentStates;
          const newStates = adjustSubSliders(
            targetPosition,
            currentStates,
            components
          );
          set({
            componentStates: newStates,
            smoothedClause: null,
          });
        },

        loadPreset: (preset) => {
          const newStates: Record<string, ComponentState> = {};

          // Start with all components at defaults, disabled
          for (const component of components) {
            newStates[component.id] = {
              enabled: false,
              position: component.defaultPosition,
            };
          }

          // Apply preset positions
          for (const [componentId, presetState] of Object.entries(preset.positions)) {
            if (newStates[componentId]) {
              newStates[componentId] = {
                enabled: presetState.enabled,
                position: presetState.position,
              };
            }
          }

          set({
            componentStates: newStates,
            smoothedClause: null,
          });
        },

        loadParsedResult: (result) => {
          const newStates: Record<string, ComponentState> = {};

          // Initialize all components as disabled
          for (const component of components) {
            newStates[component.id] = {
              enabled: false,
              position: component.defaultPosition,
            };
          }

          // Apply parsed positions
          for (const [componentId, parsed] of Object.entries(result.components)) {
            if (newStates[componentId]) {
              newStates[componentId] = {
                enabled: parsed.enabled,
                position: parsed.position,
                confidence: parsed.confidence,
                parsedExcerpt: parsed.excerpt,
              };
            }
          }

          set({
            componentStates: newStates,
            parsedResult: result,
            mode: 'analysis',
            smoothedClause: null,
          });
        },

        setOriginalClause: (clause) => {
          set({ originalClause: clause });
        },

        resetToDefaults: () => {
          set({
            componentStates: initializeComponentStates(components),
            originalClause: null,
            parsedResult: null,
            smoothedClause: null,
            mode: 'drafting',
          });
        },

        setSmoothedClause: (clause) => {
          set({ smoothedClause: clause });
        },

        setSmoothingInProgress: (inProgress) => {
          set({ smoothingInProgress: inProgress });
        },

        setParsingInProgress: (inProgress) => {
          set({ parsingInProgress: inProgress });
        },

        initializeStates: (states) => {
          set({ componentStates: states });
        },
      }),
      {
        name: 'indemnification-store',
        // Only persist component states, not async flags
        partialize: (state) => ({
          mode: state.mode,
          componentStates: state.componentStates,
          originalClause: state.originalClause,
        }),
      }
    ),
    { name: 'IndemnificationStore' }
  )
);

// Derived selectors (computed values)

/**
 * Hook to get the current master position (0-100)
 */
export function useMasterPosition(): number {
  const componentStates = useStore((state) => state.componentStates);
  return calculateMasterPosition(componentStates, components);
}

/**
 * Hook to get effective weights for all components
 */
export function useEffectiveWeights(): Record<string, number> {
  const componentStates = useStore((state) => state.componentStates);
  return getEffectiveWeights(componentStates, components);
}

/**
 * Hook to get all active interactions
 */
export function useActiveInteractions(): Interaction[] {
  const componentStates = useStore((state) => state.componentStates);
  return detectInteractions(componentStates, interactions);
}

/**
 * Hook to get the assembled clause
 */
export function useAssembledClause(): AssembledClause {
  const componentStates = useStore((state) => state.componentStates);
  return assembleClause(componentStates, components, clauseTemplatesData);
}

/**
 * Hook to get a specific component's current state
 */
export function useComponentState(componentId: string): ComponentState | undefined {
  return useStore((state) => state.componentStates[componentId]);
}

/**
 * Export components for use elsewhere
 */
export { components, interactions };
