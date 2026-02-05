'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, FileText, Sparkles, Loader2 } from 'lucide-react';
import { useStore, useAssembledClause } from '@/store/useStore';
import { Button, Card } from '@/components/ui';

export function ClauseDisplay() {
  const [hoveredComponent, setHoveredComponent] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);

  const assembledClause = useAssembledClause();
  const smoothedClause = useStore((state) => state.smoothedClause);
  const smoothingInProgress = useStore((state) => state.smoothingInProgress);

  // Determine which text to display
  const displayText = smoothedClause || assembledClause?.rawText || '';
  const isSmoothed = !!smoothedClause;

  // Copy to clipboard
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayText);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch {
      console.error('Failed to copy to clipboard');
    }
  };

  // Render clause sections with component highlighting
  const renderSections = () => {
    if (!assembledClause || isSmoothed) {
      // For smoothed text or no assembly, render as plain text
      return (
        <div className="legal-text text-surface-200 whitespace-pre-wrap">
          {displayText || (
            <span className="text-surface-500 italic">
              Enable components and adjust positions to generate clause text.
            </span>
          )}
        </div>
      );
    }

    // Render structured sections with component highlighting
    return (
      <div className="legal-text space-y-6">
        {assembledClause.sections.map((section) => (
          <div key={section.id}>
            <h3 className="font-bold text-surface-100 mb-3">
              <span className="section-number">{section.sectionNumber}</span>{' '}
              {section.title}
            </h3>
            <div className="space-y-4">
              {section.subsections.map((subsection) => (
                <div key={subsection.id}>
                  {subsection.title && (
                    <h4 className="font-semibold text-surface-200 mb-2">
                      {subsection.title}
                    </h4>
                  )}
                  <p className="text-surface-300">
                    {subsection.sourceComponents.map((componentId, idx) => (
                      <span
                        key={`${componentId}-${idx}`}
                        className={`clause-segment ${
                          hoveredComponent === componentId ? 'highlighted' : ''
                        }`}
                        onMouseEnter={() => setHoveredComponent(componentId)}
                        onMouseLeave={() => setHoveredComponent(null)}
                        data-component-id={componentId}
                      >
                        {subsection.text}
                      </span>
                    ))}
                    {subsection.sourceComponents.length === 0 && (
                      <span>{subsection.text}</span>
                    )}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Defined terms */}
        {assembledClause.definedTerms.length > 0 && (
          <div className="border-t border-surface-700 pt-6">
            <h3 className="font-bold text-surface-100 mb-3">Definitions</h3>
            <dl className="space-y-2">
              {assembledClause.definedTerms.map(({ term, definition }) => (
                <div key={term}>
                  <dt className="font-semibold text-surface-200 inline">
                    &ldquo;{term}&rdquo;
                  </dt>
                  <dd className="text-surface-300 inline">
                    {' '}
                    means {definition}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-surface-700">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-surface-400" />
          <h2 className="font-semibold text-surface-100">Generated Clause</h2>
          {isSmoothed && (
            <span className="flex items-center gap-1 text-xs text-risk-green">
              <Sparkles className="w-3 h-3" />
              Polished
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {smoothingInProgress && (
            <span className="flex items-center gap-2 text-sm text-surface-400">
              <Loader2 className="w-4 h-4 animate-spin" />
              Smoothing...
            </span>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            disabled={!displayText}
            leftIcon={
              copySuccess ? (
                <Check className="w-4 h-4 text-risk-green" />
              ) : (
                <Copy className="w-4 h-4" />
              )
            }
          >
            {copySuccess ? 'Copied!' : 'Copy'}
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <AnimatePresence mode="wait">
          {smoothingInProgress ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {/* Shimmer loading skeleton */}
              <div className="shimmer h-4 w-3/4 rounded" />
              <div className="shimmer h-4 w-full rounded" />
              <div className="shimmer h-4 w-5/6 rounded" />
              <div className="shimmer h-4 w-2/3 rounded" />
              <div className="shimmer h-4 w-full rounded" />
              <div className="shimmer h-4 w-4/5 rounded" />
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {renderSections()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-surface-700 text-xs text-surface-500 flex items-center justify-between">
        <span>[DRAFT — Not Reviewed by Counsel]</span>
        {assembledClause && (
          <span suppressHydrationWarning>
            {new Date(assembledClause.metadata.timestamp).toLocaleTimeString()}
          </span>
        )}
      </div>
    </div>
  );
}
