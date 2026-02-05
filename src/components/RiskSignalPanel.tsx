'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Shield,
} from 'lucide-react';
import { useActiveInteractions } from '@/store/useStore';
import { Badge, Card } from '@/components/ui';
import type { Interaction, Severity } from '@/types';

const severityIcons: Record<Severity, React.ReactNode> = {
  red: <AlertTriangle className="w-5 h-5 text-risk-red" />,
  yellow: <AlertCircle className="w-5 h-5 text-risk-yellow" />,
  green: <CheckCircle className="w-5 h-5 text-risk-green" />,
};

const severityLabels: Record<Severity, string> = {
  red: 'High Risk',
  yellow: 'Moderate Risk',
  green: 'Low Risk',
};

interface InteractionCardProps {
  interaction: Interaction;
}

function InteractionCard({ interaction }: InteractionCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Card
      padding="none"
      className={`border ${
        interaction.severity === 'red'
          ? 'border-risk-red/30 bg-risk-red/5'
          : 'border-risk-yellow/30 bg-risk-yellow/5'
      }`}
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-3 flex items-start gap-3 text-left"
      >
        {severityIcons[interaction.severity]}
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-surface-100">{interaction.title}</h4>
          <p className="text-sm text-surface-400 mt-0.5 line-clamp-2">
            {interaction.explanation}
          </p>
        </div>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-surface-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-surface-400" />
          )}
        </motion.div>
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 pt-0 border-t border-surface-700 mt-2 pt-3 space-y-3">
              <div>
                <h5 className="text-xs font-medium text-surface-400 mb-1">
                  Components Involved
                </h5>
                <div className="flex flex-wrap gap-1">
                  {interaction.componentIds.map((id) => (
                    <Badge key={id} variant="outline">
                      {id}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <h5 className="text-xs font-medium text-surface-400 mb-1">
                  Recommendation
                </h5>
                <p className="text-sm text-surface-200">
                  {interaction.recommendation}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

export function RiskSignalPanel() {
  const activeInteractions = useActiveInteractions();

  // Group interactions by severity
  const redInteractions = activeInteractions.filter((i) => i.severity === 'red');
  const yellowInteractions = activeInteractions.filter(
    (i) => i.severity === 'yellow'
  );

  const hasRisks = activeInteractions.length > 0;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-surface-700">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-surface-400" />
          <h2 className="font-semibold text-surface-100">Risk Signals</h2>
        </div>
        {hasRisks && (
          <div className="flex items-center gap-2">
            {redInteractions.length > 0 && (
              <Badge severity="red">{redInteractions.length}</Badge>
            )}
            {yellowInteractions.length > 0 && (
              <Badge severity="yellow">{yellowInteractions.length}</Badge>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {!hasRisks ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <CheckCircle className="w-12 h-12 text-risk-green mb-3" />
            <h3 className="font-medium text-surface-100">No Active Risks</h3>
            <p className="text-sm text-surface-400 mt-1 max-w-xs">
              Current component positions don&apos;t trigger any cross-component
              interaction warnings.
            </p>
          </div>
        ) : (
          <>
            {/* Red (high risk) interactions */}
            {redInteractions.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-risk-red" />
                  <h3 className="text-sm font-medium text-risk-red">
                    {severityLabels.red} ({redInteractions.length})
                  </h3>
                </div>
                <div className="space-y-2">
                  {redInteractions.map((interaction) => (
                    <InteractionCard
                      key={interaction.id}
                      interaction={interaction}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Yellow (moderate risk) interactions */}
            {yellowInteractions.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-4 h-4 text-risk-yellow" />
                  <h3 className="text-sm font-medium text-risk-yellow">
                    {severityLabels.yellow} ({yellowInteractions.length})
                  </h3>
                </div>
                <div className="space-y-2">
                  {yellowInteractions.map((interaction) => (
                    <InteractionCard
                      key={interaction.id}
                      interaction={interaction}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer disclaimer */}
      <div className="p-3 border-t border-surface-700 text-xs text-surface-500">
        Risk signals indicate potential cross-component interactions. Always
        review with qualified counsel.
      </div>
    </div>
  );
}
