'use client';

import { useMemo } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { Bookmark, Building, FileText } from 'lucide-react';
import presetsData from '@/data/presets.json';
import { useStore } from '@/store/useStore';
import { Button, Card } from '@/components/ui';
import type { Preset } from '@/types';

const presets = presetsData as Preset[];

export function PresetSelector() {
  const loadPreset = useStore((state) => state.loadPreset);
  const resetToDefaults = useStore((state) => state.resetToDefaults);

  // Group presets by category
  const grouped = useMemo(() => {
    const contractTypes = presets.filter((p) => p.category === 'contractType');
    const named = presets.filter((p) => p.category === 'named');
    return { contractTypes, named };
  }, []);

  const handleSelectPreset = (preset: Preset) => {
    loadPreset(preset);
  };

  return (
    <Card padding="none">
      <div className="p-4 border-b border-surface-700">
        <h3 className="font-medium text-surface-100 flex items-center gap-2">
          <Bookmark className="w-5 h-5 text-partyA" />
          Presets
        </h3>
        <p className="text-sm text-surface-400 mt-1">
          Start from a contract type or named position.
        </p>
      </div>

      <Tabs.Root defaultValue="contract" className="p-4">
        <Tabs.List className="flex gap-2 mb-4 border-b border-surface-700 pb-2">
          <Tabs.Trigger
            value="contract"
            className="flex items-center gap-2 px-3 py-2 text-sm rounded-md data-[state=active]:bg-partyA data-[state=active]:text-white text-surface-400 hover:text-surface-200 transition-colors"
          >
            <Building className="w-4 h-4" />
            Contract Types
          </Tabs.Trigger>
          <Tabs.Trigger
            value="named"
            className="flex items-center gap-2 px-3 py-2 text-sm rounded-md data-[state=active]:bg-partyA data-[state=active]:text-white text-surface-400 hover:text-surface-200 transition-colors"
          >
            <FileText className="w-4 h-4" />
            Named Positions
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="contract" className="space-y-2">
          {grouped.contractTypes.map((preset) => (
            <button
              key={preset.id}
              onClick={() => handleSelectPreset(preset)}
              className="w-full text-left p-3 bg-surface-700/50 hover:bg-surface-700 rounded-lg transition-colors"
            >
              <h4 className="font-medium text-surface-100">{preset.name}</h4>
              <p className="text-sm text-surface-400 mt-0.5">
                {preset.description}
              </p>
            </button>
          ))}
        </Tabs.Content>

        <Tabs.Content value="named" className="space-y-2">
          {grouped.named.map((preset) => (
            <button
              key={preset.id}
              onClick={() => handleSelectPreset(preset)}
              className="w-full text-left p-3 bg-surface-700/50 hover:bg-surface-700 rounded-lg transition-colors"
            >
              <h4 className="font-medium text-surface-100">{preset.name}</h4>
              <p className="text-sm text-surface-400 mt-0.5">
                {preset.description}
              </p>
            </button>
          ))}
        </Tabs.Content>
      </Tabs.Root>

      <div className="px-4 pb-4">
        <Button variant="ghost" size="sm" onClick={resetToDefaults} className="w-full">
          Reset to Defaults
        </Button>
      </div>
    </Card>
  );
}
