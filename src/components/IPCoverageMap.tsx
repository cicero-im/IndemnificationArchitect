'use client';

import { useMemo } from 'react';
import { useStore } from '@/store/useStore';
import { useIPComponents } from '@/hooks';
import { Tooltip, TooltipProvider } from '@/components/ui';

// IP types and their display labels
const IP_TYPES = [
  { id: 'patents', label: 'Patents' },
  { id: 'copyrights', label: 'Copyrights' },
  { id: 'trademarks', label: 'Trademarks' },
  { id: 'tradesecrets', label: 'Trade Secrets' },
];

// Coverage dimensions
const DIMENSIONS = [
  { id: 'rightsCovered', label: 'Rights Covered', componentId: 'ip.rightsCovered' },
  { id: 'standard', label: 'Standard', componentId: 'ip.infringementStandard' },
  { id: 'geographic', label: 'Geographic', componentId: 'ip.geoScope' },
  { id: 'damages', label: 'Damages', componentId: 'ip.damages' },
];

export function IPCoverageMap() {
  const componentStates = useStore((state) => state.componentStates);
  const ipComponents = useIPComponents();

  // Calculate coverage intensity for each cell
  const getCoverageLevel = (ipType: string, dimension: string): number => {
    const component = ipComponents.find((c) => c.id === dimension);
    if (!component) return 0;

    const state = componentStates[dimension];
    if (!state?.enabled) return 0;

    // Normalize position to 0-1 range
    const maxPos = component.positions.length - 1;
    const normalized = state.position / maxPos;

    // Check if this IP type is specifically covered based on component position
    // Higher positions = more coverage = higher intensity
    // For ip.rightsCovered, position determines which IP types are included
    if (dimension === 'ip.rightsCovered') {
      const position = state.position;
      // Position 0: None
      // Position 1: Patents only
      // Position 2: Patents + Copyrights
      // Position 3: Patents + Copyrights + Trademarks
      // Position 4+: All IP types
      const coverageMap: Record<string, number> = {
        patents: position >= 1 ? normalized : 0,
        copyrights: position >= 2 ? normalized : 0,
        trademarks: position >= 3 ? normalized : 0,
        tradesecrets: position >= 4 ? normalized : 0,
      };
      return coverageMap[ipType] ?? 0;
    }

    // For other dimensions, coverage applies to all enabled IP types
    return normalized;
  };

  // Get color class based on coverage level
  const getCellColor = (level: number): string => {
    if (level === 0) return 'bg-surface-700';
    if (level < 0.33) return 'bg-partyA/30';
    if (level < 0.67) return 'bg-partyA/50';
    return 'bg-partyA/80';
  };

  // Get tooltip content for a cell
  const getCellTooltip = (ipType: string, dimension: typeof DIMENSIONS[0]): string => {
    const level = getCoverageLevel(ipType, dimension.componentId);
    if (level === 0) return `${ipType} ${dimension.label}: Not covered`;
    const intensity = level < 0.33 ? 'Low' : level < 0.67 ? 'Moderate' : 'High';
    return `${ipType} ${dimension.label}: ${intensity} coverage`;
  };

  return (
    <div className="bg-surface-700/50 rounded-lg p-4">
      <h4 className="text-sm font-medium text-surface-200 mb-3">
        IP Coverage Matrix
      </h4>

      <TooltipProvider>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="text-left text-surface-400 font-normal pb-2 pr-3">
                  IP Type
                </th>
                {DIMENSIONS.map((dim) => (
                  <th
                    key={dim.id}
                    className="text-center text-surface-400 font-normal pb-2 px-2"
                  >
                    {dim.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {IP_TYPES.map((ipType) => (
                <tr key={ipType.id}>
                  <td className="py-1 pr-3 text-surface-200">{ipType.label}</td>
                  {DIMENSIONS.map((dim) => {
                    const level = getCoverageLevel(ipType.id, dim.componentId);
                    return (
                      <td key={dim.id} className="px-2 py-1">
                        <Tooltip content={getCellTooltip(ipType.id, dim)}>
                          <div
                            className={`h-6 rounded ${getCellColor(level)} transition-colors cursor-help`}
                          />
                        </Tooltip>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </TooltipProvider>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 text-xs text-surface-400">
        <span>Coverage:</span>
        <div className="flex items-center gap-2">
          <div className="w-4 h-3 rounded bg-surface-700" />
          <span>None</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-3 rounded bg-partyA/30" />
          <span>Low</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-3 rounded bg-partyA/50" />
          <span>Moderate</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-3 rounded bg-partyA/80" />
          <span>High</span>
        </div>
      </div>
    </div>
  );
}
