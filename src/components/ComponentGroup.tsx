'use client';

import { useState } from 'react';
import * as Accordion from '@radix-ui/react-accordion';
import { motion } from 'framer-motion';
import { ChevronDown, Layers, Shield, FileText, Lock, Wrench } from 'lucide-react';
import { ComponentSlider } from './ComponentSlider';
import { IPSection } from './IPSection';
import { Badge } from '@/components/ui';
import { useComponentsByCategory, getCategoryInfo } from '@/hooks';
import { useStore, useActiveInteractions } from '@/store/useStore';
import type { ComponentCategory } from '@/types';

const categoryIcons: Record<ComponentCategory, React.ReactNode> = {
  core: <Layers className="w-5 h-5" />,
  ip: <Shield className="w-5 h-5" />,
  procedure: <FileText className="w-5 h-5" />,
  limitation: <Lock className="w-5 h-5" />,
  supporting: <Wrench className="w-5 h-5" />,
};

const categoryOrder: ComponentCategory[] = [
  'core',
  'ip',
  'procedure',
  'limitation',
  'supporting',
];

export function ComponentGroup() {
  const [expandedCategories, setExpandedCategories] = useState<string[]>([
    'core',
  ]);
  const componentsByCategory = useComponentsByCategory();
  const componentStates = useStore((state) => state.componentStates);
  const activeInteractions = useActiveInteractions();

  // Count active interactions per category
  const getCategoryInteractionCount = (category: ComponentCategory): number => {
    const components = componentsByCategory[category];
    const componentIds = components.map((c) => c.id);
    return activeInteractions.filter((i) =>
      i.componentIds.some((id) => componentIds.includes(id))
    ).length;
  };

  // Count enabled components per category
  const getCategoryEnabledCount = (category: ComponentCategory): number => {
    const components = componentsByCategory[category];
    return components.filter(
      (c) => componentStates[c.id]?.enabled ?? false
    ).length;
  };

  // Check if any interaction in category is red
  const getCategoryHasRedRisk = (category: ComponentCategory): boolean => {
    const components = componentsByCategory[category];
    const componentIds = components.map((c) => c.id);
    return activeInteractions.some(
      (i) =>
        i.severity === 'red' &&
        i.componentIds.some((id) => componentIds.includes(id))
    );
  };

  return (
    <Accordion.Root
      type="multiple"
      value={expandedCategories}
      onValueChange={setExpandedCategories}
      className="space-y-2"
    >
      {categoryOrder.map((category) => {
        const info = getCategoryInfo(category);
        const components = componentsByCategory[category];
        const interactionCount = getCategoryInteractionCount(category);
        const enabledCount = getCategoryEnabledCount(category);
        const totalCount = components.length;
        const hasRedRisk = getCategoryHasRedRisk(category);

        // IP category gets special treatment
        if (category === 'ip') {
          return (
            <Accordion.Item
              key={category}
              value={category}
              className="bg-surface-800 border border-surface-700 rounded-lg overflow-hidden"
            >
              <Accordion.Header>
                <Accordion.Trigger className="w-full px-4 py-3 flex items-center justify-between hover:bg-surface-700/50 transition-colors group">
                  <div className="flex items-center gap-3">
                    <span className="text-partyA">
                      {categoryIcons[category]}
                    </span>
                    <div className="text-left">
                      <h3 className="font-semibold text-surface-100">
                        {info.name}
                      </h3>
                      <p className="text-sm text-surface-400">
                        {info.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {enabledCount}/{totalCount} enabled
                    </Badge>
                    {interactionCount > 0 && (
                      <Badge severity={hasRedRisk ? 'red' : 'yellow'}>
                        {interactionCount} interaction
                        {interactionCount > 1 ? 's' : ''}
                      </Badge>
                    )}
                    <motion.div
                      animate={{
                        rotate: expandedCategories.includes(category) ? 180 : 0,
                      }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronDown className="w-5 h-5 text-surface-400 group-hover:text-surface-200" />
                    </motion.div>
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="accordion-content">
                <div className="px-4 pb-4">
                  <IPSection />
                </div>
              </Accordion.Content>
            </Accordion.Item>
          );
        }

        // Regular categories
        return (
          <Accordion.Item
            key={category}
            value={category}
            className="bg-surface-800 border border-surface-700 rounded-lg overflow-hidden"
          >
            <Accordion.Header>
              <Accordion.Trigger className="w-full px-4 py-3 flex items-center justify-between hover:bg-surface-700/50 transition-colors group">
                <div className="flex items-center gap-3">
                  <span className="text-partyA">{categoryIcons[category]}</span>
                  <div className="text-left">
                    <h3 className="font-semibold text-surface-100">
                      {info.name}
                    </h3>
                    <p className="text-sm text-surface-400">
                      {info.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    {enabledCount}/{totalCount} enabled
                  </Badge>
                  {interactionCount > 0 && (
                    <Badge severity={hasRedRisk ? 'red' : 'yellow'}>
                      {interactionCount} interaction
                      {interactionCount > 1 ? 's' : ''}
                    </Badge>
                  )}
                  <motion.div
                    animate={{
                      rotate: expandedCategories.includes(category) ? 180 : 0,
                    }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="w-5 h-5 text-surface-400 group-hover:text-surface-200" />
                  </motion.div>
                </div>
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className="accordion-content">
              <div className="px-4 pb-4 space-y-3">
                {components.map((component) => (
                  <ComponentSlider key={component.id} component={component} />
                ))}
              </div>
            </Accordion.Content>
          </Accordion.Item>
        );
      })}
    </Accordion.Root>
  );
}
