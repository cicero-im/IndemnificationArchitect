'use client';

import { useState, useMemo } from 'react';
import * as Slider from '@radix-ui/react-slider';
import * as Checkbox from '@radix-ui/react-checkbox';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Check,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { useStore, useActiveInteractions } from '@/store/useStore';
import { Badge, Card, Tooltip, TooltipProvider } from '@/components/ui';
import type { Component, Severity } from '@/types';

interface ComponentSliderProps {
  component: Component;
}

export function ComponentSlider({ component }: ComponentSliderProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const componentState = useStore(
    (state) => state.componentStates[component.id]
  );
  const setComponentPosition = useStore((state) => state.setComponentPosition);
  const setComponentEnabled = useStore((state) => state.setComponentEnabled);
  const activeInteractions = useActiveInteractions();

  // Get interactions affecting this component
  const componentInteractions = useMemo(
    () =>
      activeInteractions.filter((i) => i.componentIds.includes(component.id)),
    [activeInteractions, component.id]
  );

  // Determine highest risk level for this component
  const highestRisk = useMemo((): Severity => {
    // Check active interactions first
    if (componentInteractions.some((i) => i.severity === 'red')) return 'red';
    if (componentInteractions.some((i) => i.severity === 'yellow'))
      return 'yellow';

    // Then check current position's inherent risk
    const currentPosition = component.positions[componentState?.position ?? 0];
    return currentPosition?.escapeHatchRisk ?? 'green';
  }, [componentInteractions, component.positions, componentState?.position]);

  if (!componentState) return null;

  const currentPosition = component.positions[componentState.position];
  const maxPosition = component.positions.length - 1;
  const isEnabled = componentState.enabled;

  return (
    <Card
      variant={isExpanded ? 'highlighted' : 'default'}
      padding="none"
      className={`transition-opacity ${!isEnabled ? 'opacity-50' : ''}`}
    >
      {/* Header */}
      <div className="p-4">
        <div className="flex items-center gap-3">
          {/* Enable checkbox */}
          <TooltipProvider>
            <Tooltip
              content={isEnabled ? 'Disable this component' : 'Enable this component'}
            >
              <Checkbox.Root
                checked={isEnabled}
                onCheckedChange={(checked) =>
                  setComponentEnabled(component.id, checked as boolean)
                }
                className="w-5 h-5 flex items-center justify-center bg-surface-700 border border-surface-500 rounded hover:border-partyA focus:outline-none focus:ring-2 focus:ring-partyA focus:ring-offset-2 focus:ring-offset-surface-800 data-[state=checked]:bg-partyA data-[state=checked]:border-partyA"
              >
                <Checkbox.Indicator>
                  <Check className="w-3.5 h-3.5 text-white" />
                </Checkbox.Indicator>
              </Checkbox.Root>
            </Tooltip>
          </TooltipProvider>

          {/* Component name and info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-surface-100 truncate">
                {component.name}
              </h3>
              {highestRisk !== 'green' && isEnabled && (
                <Badge severity={highestRisk}>
                  {highestRisk === 'red' ? (
                    <AlertTriangle className="w-3 h-3" />
                  ) : (
                    <Info className="w-3 h-3" />
                  )}
                  {componentInteractions.length > 0
                    ? `${componentInteractions.length} interaction${componentInteractions.length > 1 ? 's' : ''}`
                    : highestRisk}
                </Badge>
              )}
            </div>
            {isEnabled && currentPosition && (
              <p className="text-sm text-surface-400 truncate">
                {currentPosition.shortLabel}
              </p>
            )}
          </div>

          {/* Expand button */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 text-surface-400 hover:text-surface-200 hover:bg-surface-700 rounded transition-colors"
            aria-expanded={isExpanded}
          >
            {isExpanded ? (
              <ChevronUp className="w-5 h-5" />
            ) : (
              <ChevronDown className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Slider (when enabled) */}
        {isEnabled && (
          <div className="mt-4">
            <TooltipProvider>
              <Slider.Root
                className="relative flex items-center select-none touch-none w-full h-5 cursor-pointer"
                value={[componentState.position]}
                onValueChange={([value]) =>
                  setComponentPosition(component.id, value)
                }
                min={0}
                max={maxPosition}
                step={1}
              >
                <Slider.Track className="relative grow rounded-full h-2 bg-surface-600">
                  <Slider.Range className="absolute h-full rounded-full slider-track-gradient" />
                </Slider.Track>

                {/* Tick marks */}
                {component.positions.map((pos, index) => (
                  <Tooltip
                    key={pos.index}
                    content={
                      <div className="max-w-xs">
                        <div className="font-semibold text-sm">
                          {pos.shortLabel}
                        </div>
                        <Badge
                          severity={pos.escapeHatchRisk}
                          className="mt-1"
                        >
                          {pos.escapeHatchRisk} risk
                        </Badge>
                      </div>
                    }
                  >
                    <div
                      className={`absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full cursor-pointer transition-colors ${
                        index <= componentState.position
                          ? 'bg-surface-300'
                          : 'bg-surface-500'
                      }`}
                      style={{
                        left: `${(index / maxPosition) * 100}%`,
                        marginLeft: index === 0 ? 0 : index === maxPosition ? -8 : -4,
                      }}
                    />
                  </Tooltip>
                ))}

                <Slider.Thumb
                  className="block w-5 h-5 bg-white rounded-full shadow-lg border-2 border-surface-300 hover:border-partyA focus:outline-none focus:ring-2 focus:ring-partyA focus:ring-offset-2 focus:ring-offset-surface-800 transition-colors"
                  aria-label={`${component.name} position`}
                />
              </Slider.Root>
            </TooltipProvider>

            {/* Position labels */}
            <div className="flex justify-between mt-1 text-xs text-surface-500">
              <span>Party A</span>
              <span>Party B</span>
            </div>
          </div>
        )}
      </div>

      {/* Expanded details */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-2 border-t border-surface-700 space-y-4">
              {/* Description */}
              <p className="text-sm text-surface-300">{component.description}</p>

              {isEnabled && currentPosition && (
                <>
                  {/* Party impacts */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-partyA/10 border border-partyA/20 rounded-lg">
                      <h4 className="text-xs font-medium text-partyA mb-1">
                        Party A Impact
                      </h4>
                      <p className="text-sm text-surface-300">
                        {currentPosition.partyAImpact}
                      </p>
                    </div>
                    <div className="p-3 bg-partyB/10 border border-partyB/20 rounded-lg">
                      <h4 className="text-xs font-medium text-partyB mb-1">
                        Party B Impact
                      </h4>
                      <p className="text-sm text-surface-300">
                        {currentPosition.partyBImpact}
                      </p>
                    </div>
                  </div>

                  {/* Escape hatch warning */}
                  {currentPosition.escapeHatchRisk !== 'green' &&
                    currentPosition.escapeHatchNote && (
                      <div
                        className={`p-3 rounded-lg border ${
                          currentPosition.escapeHatchRisk === 'red'
                            ? 'bg-risk-red/10 border-risk-red/30'
                            : 'bg-risk-yellow/10 border-risk-yellow/30'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <AlertTriangle
                            className={`w-4 h-4 mt-0.5 ${
                              currentPosition.escapeHatchRisk === 'red'
                                ? 'text-risk-red'
                                : 'text-risk-yellow'
                            }`}
                          />
                          <div>
                            <h4
                              className={`text-sm font-medium ${
                                currentPosition.escapeHatchRisk === 'red'
                                  ? 'text-risk-red'
                                  : 'text-risk-yellow'
                              }`}
                            >
                              Risk Note
                            </h4>
                            <p className="text-sm text-surface-300 mt-1">
                              {currentPosition.escapeHatchNote}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                  {/* Active interactions */}
                  {componentInteractions.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-surface-200">
                        Active Interactions
                      </h4>
                      {componentInteractions.map((interaction) => (
                        <div
                          key={interaction.id}
                          className={`p-3 rounded-lg border ${
                            interaction.severity === 'red'
                              ? 'bg-risk-red/10 border-risk-red/30'
                              : 'bg-risk-yellow/10 border-risk-yellow/30'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <Badge severity={interaction.severity}>
                              {interaction.severity}
                            </Badge>
                            <span className="text-sm font-medium text-surface-100">
                              {interaction.title}
                            </span>
                          </div>
                          <p className="text-sm text-surface-300">
                            {interaction.explanation}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Position confidence (Analysis Mode) */}
                  {componentState.confidence !== undefined && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-surface-400">Confidence:</span>
                      <div className="flex-1 h-2 bg-surface-600 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-partyA rounded-full"
                          style={{ width: `${componentState.confidence * 100}%` }}
                        />
                      </div>
                      <span className="text-surface-300">
                        {Math.round(componentState.confidence * 100)}%
                      </span>
                    </div>
                  )}

                  {/* Parsed excerpt (Analysis Mode) */}
                  {componentState.parsedExcerpt && (
                    <div className="p-3 bg-surface-700/50 rounded-lg">
                      <h4 className="text-xs font-medium text-surface-400 mb-1">
                        Matched Text
                      </h4>
                      <p className="text-sm text-surface-200 italic">
                        &ldquo;{componentState.parsedExcerpt}&rdquo;
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
