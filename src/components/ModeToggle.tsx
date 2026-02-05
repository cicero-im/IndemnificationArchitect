'use client';

import { motion } from 'framer-motion';
import { PenTool, Search } from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { AppMode } from '@/types';

export function ModeToggle() {
  const mode = useStore((state) => state.mode);
  const setMode = useStore((state) => state.setMode);

  const modes: { id: AppMode; label: string; icon: React.ReactNode }[] = [
    { id: 'drafting', label: 'Draft', icon: <PenTool className="w-4 h-4" /> },
    { id: 'analysis', label: 'Analyze', icon: <Search className="w-4 h-4" /> },
  ];

  return (
    <div className="relative flex bg-surface-700 rounded-lg p-1">
      {/* Animated background indicator */}
      <motion.div
        className="absolute top-1 bottom-1 bg-partyA rounded-md"
        initial={false}
        animate={{
          left: mode === 'drafting' ? 4 : '50%',
          width: 'calc(50% - 4px)',
        }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      />

      {modes.map(({ id, label, icon }) => (
        <button
          key={id}
          onClick={() => setMode(id)}
          className={`relative z-10 flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors ${
            mode === id ? 'text-white' : 'text-surface-400 hover:text-surface-200'
          }`}
          aria-pressed={mode === id}
        >
          {icon}
          {label}
        </button>
      ))}
    </div>
  );
}
