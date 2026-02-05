'use client';

import * as Slider from '@radix-ui/react-slider';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Scale } from 'lucide-react';
import { useStore, useMasterPosition } from '@/store/useStore';
import { Tooltip, TooltipProvider } from '@/components/ui';

export function MasterSlider() {
  const masterPosition = useMasterPosition();
  const setMasterPosition = useStore((state) => state.setMasterPosition);

  // Calculate display values
  const roundedPosition = Math.round(masterPosition);
  const partyAFavor = 100 - roundedPosition;
  const partyBFavor = roundedPosition;

  // Determine which party is favored
  const getBalanceLabel = () => {
    if (roundedPosition < 40) return 'Favors Party A';
    if (roundedPosition > 60) return 'Favors Party B';
    return 'Balanced';
  };

  const getBalanceColor = () => {
    if (roundedPosition < 40) return 'text-partyA';
    if (roundedPosition > 60) return 'text-partyB';
    return 'text-surface-300';
  };

  return (
    <div className="bg-surface-800 border border-surface-700 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Scale className="w-5 h-5 text-surface-400" />
          <h2 className="text-lg font-semibold text-surface-100">
            Overall Balance
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <motion.span
            key={roundedPosition}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`text-2xl font-bold tabular-nums ${getBalanceColor()}`}
          >
            {roundedPosition}
          </motion.span>
          <span className={`text-sm ${getBalanceColor()}`}>
            {getBalanceLabel()}
          </span>
        </div>
      </div>

      {/* Party labels */}
      <div className="flex items-center justify-between mb-2 text-sm">
        <div className="flex items-center gap-1 text-partyA">
          <ArrowLeft className="w-4 h-4" />
          <span>Party A ({partyAFavor}%)</span>
        </div>
        <div className="flex items-center gap-1 text-partyB">
          <span>Party B ({partyBFavor}%)</span>
          <ArrowRight className="w-4 h-4" />
        </div>
      </div>

      {/* Slider */}
      <TooltipProvider>
        <Tooltip
          content={
            <div className="text-center">
              <div className="font-semibold">{roundedPosition}/100</div>
              <div className="text-xs text-surface-400">
                Drag to adjust all components
              </div>
            </div>
          }
        >
          <Slider.Root
            className="relative flex items-center select-none touch-none w-full h-5 cursor-pointer"
            value={[masterPosition]}
            onValueChange={([value]) => setMasterPosition(value)}
            min={0}
            max={100}
            step={1}
          >
            <Slider.Track className="relative grow rounded-full h-3 slider-track-gradient">
              <Slider.Range className="absolute h-full rounded-full" />
            </Slider.Track>
            <Slider.Thumb
              className="block w-6 h-6 bg-white rounded-full shadow-lg border-2 border-surface-300 hover:border-partyA focus:outline-none focus:ring-2 focus:ring-partyA focus:ring-offset-2 focus:ring-offset-surface-800 transition-colors"
              aria-label="Master position"
            />
          </Slider.Root>
        </Tooltip>
      </TooltipProvider>

      {/* Scale markers */}
      <div className="flex justify-between mt-2 text-xs text-surface-500">
        <span>0</span>
        <span>25</span>
        <span>50</span>
        <span>75</span>
        <span>100</span>
      </div>
    </div>
  );
}
