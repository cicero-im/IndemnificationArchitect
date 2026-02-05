'use client';

import { useEffect } from 'react';
import { Scale } from 'lucide-react';
import {
  ModeToggle,
  MasterSlider,
  ComponentGroup,
  ClauseDisplay,
  ClauseInput,
  RiskSignalPanel,
  PresetSelector,
  SettingsDialog,
  TooltipProvider,
} from '@/components';
import { useStore } from '@/store/useStore';
import { useComponents } from '@/hooks';
import { initializeComponentStates } from '@/engine';

export default function Home() {
  const mode = useStore((state) => state.mode);
  const componentStates = useStore((state) => state.componentStates);
  const initializeStates = useStore((state) => state.initializeStates);
  const components = useComponents();

  // Initialize component states on first load
  useEffect(() => {
    if (Object.keys(componentStates).length === 0 && components.length > 0) {
      const initialStates = initializeComponentStates(components);
      initializeStates(initialStates);
    }
  }, [componentStates, components, initializeStates]);

  const isAnalysisMode = mode === 'analysis';

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-surface-900 pb-16">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-surface-900/95 backdrop-blur-sm border-b border-surface-700">
          <div className="max-w-[1920px] mx-auto px-4 py-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Scale className="w-8 h-8 text-partyA" />
                <div>
                  <h1 className="text-xl font-bold text-surface-100">
                    Indemnification Architect
                  </h1>
                  <p className="text-sm text-surface-400">
                    Parametric clause drafting and analysis
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <ModeToggle />
                <SettingsDialog />
              </div>
            </div>
            <MasterSlider />
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-[1920px] mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column - Sliders */}
            <div className="lg:col-span-5 space-y-4">
              {/* Analysis Mode: Clause Input */}
              {isAnalysisMode && <ClauseInput />}

              {/* Preset Selector (only in drafting mode) */}
              {!isAnalysisMode && <PresetSelector />}

              {/* Component Sliders */}
              <ComponentGroup />
            </div>

            {/* Middle Column - Clause Display */}
            <div className="lg:col-span-4">
              <div className="sticky top-[200px] bg-surface-800 border border-surface-700 rounded-lg h-[calc(100vh-240px)] overflow-hidden">
                <ClauseDisplay />
              </div>
            </div>

            {/* Right Column - Risk Signals */}
            <div className="lg:col-span-3">
              <div className="sticky top-[200px] bg-surface-800 border border-surface-700 rounded-lg h-[calc(100vh-240px)] overflow-hidden">
                <RiskSignalPanel />
              </div>
            </div>
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}
