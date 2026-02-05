'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  FileText,
  X,
  AlertCircle,
  Loader2,
  CheckCircle,
  Brain,
  Sparkles,
  Clock,
  StopCircle,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useSettingsStore, useSettingsHydrated, getProviderInfo } from '@/store/useSettingsStore';
import { Button, Card } from '@/components/ui';

type AnalysisStage =
  | 'idle'
  | 'sending'
  | 'processing'
  | 'parsing'
  | 'complete'
  | 'error'
  | 'cancelled';

const STAGE_MESSAGES: Record<AnalysisStage, string> = {
  idle: '',
  sending: 'Sending clause to LLM...',
  processing: 'AI is analyzing the clause...',
  parsing: 'Mapping to component positions...',
  complete: 'Analysis complete!',
  error: 'Analysis failed',
  cancelled: 'Analysis cancelled',
};

const STAGE_ICONS: Record<AnalysisStage, React.ReactNode> = {
  idle: null,
  sending: <Loader2 className="w-5 h-5 animate-spin text-partyA" />,
  processing: <Brain className="w-5 h-5 text-partyA animate-pulse" />,
  parsing: <Sparkles className="w-5 h-5 text-partyA animate-pulse" />,
  complete: <CheckCircle className="w-5 h-5 text-risk-green" />,
  error: <AlertCircle className="w-5 h-5 text-risk-red" />,
  cancelled: <StopCircle className="w-5 h-5 text-risk-yellow" />,
};

// Timeout warning thresholds (in seconds)
const TIMEOUT_WARNING_THRESHOLD = 60;
const TIMEOUT_CRITICAL_THRESHOLD = 120;

export function ClauseInput() {
  const [clauseText, setClauseText] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisStage, setAnalysisStage] = useState<AnalysisStage>('idle');
  const [elapsedTime, setElapsedTime] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const originalClause = useStore((state) => state.originalClause);
  const parsingInProgress = useStore((state) => state.parsingInProgress);
  const setOriginalClause = useStore((state) => state.setOriginalClause);
  const setParsingInProgress = useStore((state) => state.setParsingInProgress);
  const loadParsedResult = useStore((state) => state.loadParsedResult);

  // Get LLM settings from settings store
  const llmProvider = useSettingsStore((state) => state.llmProvider);
  const llmModel = useSettingsStore((state) => state.llmModel);
  const ollamaBaseUrl = useSettingsStore((state) => state.ollamaBaseUrl);
  const getApiKey = useSettingsStore((state) => state.getApiKey);
  const isHydrated = useSettingsHydrated();

  // Timer for elapsed time
  useEffect(() => {
    if (parsingInProgress) {
      setElapsedTime(0);
      timerRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [parsingInProgress]);

  // Simulate stage progression (since we don't have real progress from the API)
  useEffect(() => {
    if (!parsingInProgress) {
      if (analysisStage !== 'error' && analysisStage !== 'idle') {
        setAnalysisStage('complete');
        // Reset to idle after showing completion
        const timeout = setTimeout(() => setAnalysisStage('idle'), 2000);
        return () => clearTimeout(timeout);
      }
      return;
    }

    // Progress through stages based on elapsed time
    if (elapsedTime < 1) {
      setAnalysisStage('sending');
    } else if (elapsedTime < 3) {
      setAnalysisStage('processing');
    } else {
      setAnalysisStage('parsing');
    }
  }, [parsingInProgress, elapsedTime, analysisStage]);

  // Handle text file upload
  const handleFile = useCallback(async (file: File) => {
    setError(null);

    // Validate file type
    const validTypes = [
      'text/plain',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!validTypes.includes(file.type) && !file.name.endsWith('.txt')) {
      setError('Please upload a .txt or .docx file');
      return;
    }

    // Validate file size (max 100KB)
    if (file.size > 100 * 1024) {
      setError('File is too large. Maximum size is 100KB.');
      return;
    }

    try {
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        const text = await file.text();
        setClauseText(text);
      } else {
        // For .docx files, we'd need a library to parse them
        // For now, show an error
        setError('.docx parsing not yet implemented. Please paste text directly.');
      }
    } catch {
      setError('Failed to read file');
    }
  }, []);

  // Handle drag events
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFile(e.dataTransfer.files[0]);
      }
    },
    [handleFile]
  );

  // Handle file input change
  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
        handleFile(e.target.files[0]);
      }
    },
    [handleFile]
  );

  // Handle cancel button click
  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setAnalysisStage('cancelled');
    setParsingInProgress(false);
    // Reset to idle after showing cancelled message
    setTimeout(() => setAnalysisStage('idle'), 2000);
  };

  // Handle analyze button click
  const handleAnalyze = async () => {
    if (!clauseText.trim()) {
      setError('Please enter or paste clause text to analyze');
      return;
    }

    // Wait for settings to be hydrated from localStorage
    if (!isHydrated) {
      setError('Settings are still loading. Please try again in a moment.');
      return;
    }

    setError(null);
    setAnalysisStage('sending');
    setParsingInProgress(true);
    setOriginalClause(clauseText);

    // Create new abort controller for this request
    abortControllerRef.current = new AbortController();

    try {
      // Get API key for the current provider if needed
      const providerInfo = getProviderInfo(llmProvider);
      let apiKey: string | null = null;
      if (providerInfo.requiresApiKey) {
        apiKey = await getApiKey(llmProvider);
      }

      // Call the parse API endpoint with LLM provider settings
      const requestBody = {
        clauseText,
        provider: llmProvider,
        model: llmModel,
        ollamaBaseUrl: llmProvider === 'ollama' ? ollamaBaseUrl : undefined,
        apiKey: apiKey || undefined,
      };

      const response = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.details || errorData.error || 'Failed to parse clause');
      }

      const result = await response.json();
      loadParsedResult(result);
    } catch (err) {
      // Check if this was an abort error
      if (err instanceof Error && err.name === 'AbortError') {
        // Already handled in handleCancel
        return;
      }
      setAnalysisStage('error');
      setError(
        err instanceof Error ? err.message : 'Failed to analyze clause'
      );
    } finally {
      setParsingInProgress(false);
      abortControllerRef.current = null;
    }
  };

  // Clear and reset
  const handleClear = () => {
    setClauseText('');
    setError(null);
    setOriginalClause('');
    setAnalysisStage('idle');
  };

  // Format elapsed time
  const formatTime = (seconds: number): string => {
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  // If we have a parsed clause, show comparison mode prompt
  if (originalClause && !parsingInProgress) {
    return (
      <Card padding="md" className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-medium text-surface-100">Original Clause</h3>
          <Button variant="ghost" size="sm" onClick={handleClear}>
            <X className="w-4 h-4" />
          </Button>
        </div>
        <div className="max-h-48 overflow-y-auto text-sm text-surface-300 bg-surface-700/50 rounded-lg p-3">
          {originalClause}
        </div>
        <p className="text-xs text-surface-400 mt-2">
          Adjust sliders to modify the parsed clause. Toggle components on/off
          to add or remove provisions.
        </p>
      </Card>
    );
  }

  return (
    <Card padding="none" className="mb-4">
      <div className="p-4 border-b border-surface-700">
        <h3 className="font-medium text-surface-100">Paste or Upload Clause</h3>
        <p className="text-sm text-surface-400 mt-1">
          Enter an existing indemnification clause to analyze its risk balance.
        </p>
      </div>

      <div className="p-4 space-y-4">
        {/* Analysis Progress Overlay */}
        <AnimatePresence>
          {parsingInProgress && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-surface-700/80 backdrop-blur-sm rounded-lg p-4 border border-partyA/30"
            >
              <div className="flex items-center gap-3 mb-3">
                {STAGE_ICONS[analysisStage]}
                <div className="flex-1">
                  <p className="text-sm font-medium text-surface-100">
                    {STAGE_MESSAGES[analysisStage]}
                  </p>
                  <p className="text-xs text-surface-400">
                    Using {llmProvider} / {llmModel}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-xs text-surface-400">
                  <Clock className="w-3 h-3" />
                  {formatTime(elapsedTime)}
                </div>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 bg-surface-600 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-partyA rounded-full"
                  initial={{ width: '0%' }}
                  animate={{
                    width:
                      analysisStage === 'sending'
                        ? '20%'
                        : analysisStage === 'processing'
                        ? '60%'
                        : analysisStage === 'parsing'
                        ? '85%'
                        : '100%',
                  }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
              </div>

              {/* Stage indicators */}
              <div className="flex justify-between mt-2 text-xs">
                <span
                  className={
                    analysisStage === 'sending'
                      ? 'text-partyA'
                      : 'text-surface-500'
                  }
                >
                  Send
                </span>
                <span
                  className={
                    analysisStage === 'processing'
                      ? 'text-partyA'
                      : 'text-surface-500'
                  }
                >
                  Analyze
                </span>
                <span
                  className={
                    analysisStage === 'parsing'
                      ? 'text-partyA'
                      : 'text-surface-500'
                  }
                >
                  Map
                </span>
                <span
                  className={
                    analysisStage === 'complete'
                      ? 'text-risk-green'
                      : 'text-surface-500'
                  }
                >
                  Done
                </span>
              </div>

              {/* Helpful tip for long waits */}
              {elapsedTime > 10 && elapsedTime < TIMEOUT_WARNING_THRESHOLD && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs text-surface-400 mt-3 text-center"
                >
                  Large language models can take a moment to analyze complex legal text...
                </motion.p>
              )}

              {/* Timeout warning */}
              {elapsedTime >= TIMEOUT_WARNING_THRESHOLD && elapsedTime < TIMEOUT_CRITICAL_THRESHOLD && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-3 p-2 bg-risk-yellow/10 border border-risk-yellow/30 rounded text-xs text-risk-yellow text-center"
                >
                  This is taking longer than expected ({formatTime(elapsedTime)}).
                  You may want to cancel and try a smaller clause or different model.
                </motion.div>
              )}

              {/* Critical timeout warning */}
              {elapsedTime >= TIMEOUT_CRITICAL_THRESHOLD && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-3 p-2 bg-risk-red/10 border border-risk-red/30 rounded text-xs text-risk-red text-center"
                >
                  Request is taking very long ({formatTime(elapsedTime)}).
                  Consider cancelling and trying with a different model or a simpler clause.
                </motion.div>
              )}

              {/* Cancel button */}
              <div className="mt-4 flex justify-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCancel}
                  leftIcon={<StopCircle className="w-4 h-4" />}
                  className="text-surface-400 hover:text-risk-red hover:bg-risk-red/10"
                >
                  Cancel Analysis
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Drag and drop area - hidden during analysis */}
        {!parsingInProgress && (
          <>
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                dragActive
                  ? 'border-partyA bg-partyA/10'
                  : 'border-surface-600 hover:border-surface-500'
              }`}
            >
              <input
                type="file"
                accept=".txt,.docx"
                onChange={handleFileInput}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Upload
                className={`w-8 h-8 mx-auto mb-2 ${
                  dragActive ? 'text-partyA' : 'text-surface-400'
                }`}
              />
              <p className="text-surface-300">
                Drop a file here or click to upload
              </p>
              <p className="text-sm text-surface-500 mt-1">.txt or .docx files</p>
            </div>

            {/* Or divider */}
            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-surface-600" />
              <span className="text-sm text-surface-500">or paste text</span>
              <div className="flex-1 h-px bg-surface-600" />
            </div>

            {/* Text area */}
            <div className="relative">
              <textarea
                value={clauseText}
                onChange={(e) => setClauseText(e.target.value)}
                placeholder="Paste your indemnification clause text here..."
                className="w-full h-48 bg-surface-700 border border-surface-600 rounded-lg p-3 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:border-partyA resize-none"
              />
              <div className="absolute bottom-3 right-3 text-xs text-surface-500">
                {clauseText.length} characters
              </div>
            </div>
          </>
        )}

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-start gap-2 p-3 bg-risk-red/10 border border-risk-red/30 rounded-lg text-sm text-risk-red"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Analysis Error</p>
                <p className="text-risk-red/80">{error}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success message */}
        <AnimatePresence>
          {analysisStage === 'complete' && !parsingInProgress && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-2 p-3 bg-risk-green/10 border border-risk-green/30 rounded-lg text-sm text-risk-green"
            >
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
              <span>Analysis complete! Sliders updated to match your clause.</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cancelled message */}
        <AnimatePresence>
          {analysisStage === 'cancelled' && !parsingInProgress && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-2 p-3 bg-risk-yellow/10 border border-risk-yellow/30 rounded-lg text-sm text-risk-yellow"
            >
              <StopCircle className="w-4 h-4 flex-shrink-0" />
              <span>Analysis cancelled. You can try again with a different model or simpler clause.</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            disabled={!clauseText || parsingInProgress}
          >
            Clear
          </Button>
          <Button
            variant="primary"
            onClick={handleAnalyze}
            disabled={!clauseText.trim() || parsingInProgress}
            leftIcon={
              parsingInProgress ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileText className="w-4 h-4" />
              )
            }
          >
            {parsingInProgress ? 'Analyzing...' : 'Analyze Clause'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
