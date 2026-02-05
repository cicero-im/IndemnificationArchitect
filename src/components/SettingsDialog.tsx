'use client';

import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Settings,
  X,
  Check,
  AlertCircle,
  Loader2,
  Server,
  Eye,
  EyeOff,
  Trash2,
  Key,
} from 'lucide-react';
import {
  useSettingsStore,
  useCurrentProviderModels,
  useIsProviderConfigured,
  getProviderInfo,
  PROVIDER_MODELS,
  PROVIDERS_REQUIRING_API_KEY,
  type LLMProvider,
} from '@/store/useSettingsStore';
import { Button, Badge } from '@/components/ui';

export function SettingsDialog() {
  const [open, setOpen] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // API key input state
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [savingKey, setSavingKey] = useState(false);

  const llmProvider = useSettingsStore((state) => state.llmProvider);
  const llmModel = useSettingsStore((state) => state.llmModel);
  const ollamaBaseUrl = useSettingsStore((state) => state.ollamaBaseUrl);
  const providerStatus = useSettingsStore((state) => state.providerStatus);
  const apiKeyStatus = useSettingsStore((state) => state.apiKeyStatus);
  const setProvider = useSettingsStore((state) => state.setProvider);
  const setModel = useSettingsStore((state) => state.setModel);
  const setOllamaBaseUrl = useSettingsStore((state) => state.setOllamaBaseUrl);
  const setProviderStatus = useSettingsStore((state) => state.setProviderStatus);
  const setAvailableOllamaModels = useSettingsStore(
    (state) => state.setAvailableOllamaModels
  );
  const setApiKey = useSettingsStore((state) => state.setApiKey);
  const clearApiKey = useSettingsStore((state) => state.clearApiKey);
  const loadApiKeyStatus = useSettingsStore((state) => state.loadApiKeyStatus);

  const currentProviderModels = useCurrentProviderModels();
  const isConfigured = useIsProviderConfigured();

  // Check if current provider has a browser-stored key
  const hasBrowserKey = apiKeyStatus[llmProvider];
  // Check if current provider has a server-side .env key
  const hasServerKey = providerStatus[llmProvider];
  // Provider requires API key
  const requiresApiKey = getProviderInfo(llmProvider).requiresApiKey;

  // Fetch provider status and load API key status on mount
  useEffect(() => {
    async function fetchStatus() {
      try {
        // Load browser-stored key status
        await loadApiKeyStatus();

        // Fetch server-side status
        const response = await fetch('/api/settings');
        if (response.ok) {
          const data = await response.json();
          setProviderStatus(data.providerStatus);
          if (data.ollamaModels) {
            setAvailableOllamaModels(data.ollamaModels);
          }
        }
      } catch {
        console.error('Failed to fetch provider status');
      }
    }
    if (open) {
      fetchStatus();
      // Clear input when dialog opens
      setApiKeyInput('');
      setShowApiKey(false);
    }
  }, [open, setProviderStatus, setAvailableOllamaModels, loadApiKeyStatus]);

  // Clear key input when provider changes
  useEffect(() => {
    setApiKeyInput('');
    setShowApiKey(false);
  }, [llmProvider]);

  // Save API key
  const handleSaveApiKey = async () => {
    if (!apiKeyInput.trim()) return;

    setSavingKey(true);
    try {
      await setApiKey(llmProvider, apiKeyInput.trim());
      setApiKeyInput('');
      setShowApiKey(false);
      setTestResult({
        success: true,
        message: 'API key saved to browser storage',
      });
    } catch {
      setTestResult({
        success: false,
        message: 'Failed to save API key',
      });
    } finally {
      setSavingKey(false);
    }
  };

  // Clear API key
  const handleClearApiKey = () => {
    clearApiKey(llmProvider);
    setTestResult({
      success: true,
      message: 'API key removed from browser storage',
    });
  };

  // Test connection
  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);

    try {
      // Get the API key to send with the test request
      let apiKey: string | null = null;
      if (requiresApiKey && hasBrowserKey) {
        apiKey = await useSettingsStore.getState().getApiKey(llmProvider);
      }

      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: llmProvider,
          model: llmModel,
          ollamaBaseUrl: llmProvider === 'ollama' ? ollamaBaseUrl : undefined,
          apiKey: apiKey || undefined,
        }),
      });

      const data = await response.json();
      setTestResult({
        success: data.success,
        message: data.message,
      });

      // Update provider status
      if (data.providerStatus) {
        setProviderStatus(data.providerStatus);
      }
    } catch {
      setTestResult({
        success: false,
        message: 'Failed to test connection',
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button variant="ghost" size="sm" leftIcon={<Settings className="w-4 h-4" />}>
          Settings
        </Button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content max-w-xl">
          <div className="flex items-center justify-between mb-6">
            <Dialog.Title className="text-lg font-semibold text-surface-100">
              LLM Settings
            </Dialog.Title>
            <Dialog.Close asChild>
              <button className="p-2 text-surface-400 hover:text-surface-200 hover:bg-surface-700 rounded-md transition-colors">
                <X className="w-5 h-5" />
              </button>
            </Dialog.Close>
          </div>

          <div className="space-y-6">
            {/* Provider Selection */}
            <div>
              <label className="block text-sm font-medium text-surface-200 mb-2">
                LLM Provider
              </label>
              <div className="grid grid-cols-2 gap-2">
                {PROVIDER_MODELS.map(({ provider }) => {
                  const info = getProviderInfo(provider);
                  const isSelected = llmProvider === provider;
                  const hasAnyKey = providerStatus[provider] || apiKeyStatus[provider];

                  return (
                    <button
                      key={provider}
                      onClick={() => setProvider(provider)}
                      className={`p-3 text-left rounded-lg border transition-all ${
                        isSelected
                          ? 'border-partyA bg-partyA/10'
                          : 'border-surface-600 bg-surface-700/50 hover:border-surface-500'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-surface-100">
                          {info.name}
                        </span>
                        {hasAnyKey ? (
                          <Badge severity="green">
                            <Check className="w-3 h-3" />
                          </Badge>
                        ) : info.requiresApiKey ? (
                          <Badge severity="yellow">
                            <AlertCircle className="w-3 h-3" />
                          </Badge>
                        ) : (
                          <Badge severity="green">
                            <Server className="w-3 h-3" />
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-surface-400">
                        {info.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Model Selection */}
            <div>
              <label className="block text-sm font-medium text-surface-200 mb-2">
                Model
              </label>
              <select
                value={llmModel}
                onChange={(e) => setModel(e.target.value)}
                className="w-full bg-surface-700 border border-surface-600 rounded-lg p-3 text-surface-200 focus:outline-none focus:border-partyA"
              >
                {currentProviderModels.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                    {model.description ? ` — ${model.description}` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Ollama Base URL (only shown when Ollama is selected) */}
            {llmProvider === 'ollama' && (
              <div>
                <label className="block text-sm font-medium text-surface-200 mb-2">
                  Ollama Base URL
                </label>
                <input
                  type="text"
                  value={ollamaBaseUrl}
                  onChange={(e) => setOllamaBaseUrl(e.target.value)}
                  placeholder="http://localhost:11434"
                  className="w-full bg-surface-700 border border-surface-600 rounded-lg p-3 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:border-partyA"
                />
                <p className="text-xs text-surface-400 mt-1">
                  URL where Ollama is running locally
                </p>
              </div>
            )}

            {/* API Key Section (for providers that require it) */}
            {requiresApiKey && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-surface-200 flex items-center gap-2">
                    <Key className="w-4 h-4" />
                    API Key
                  </label>
                  {/* Status indicators */}
                  <div className="flex items-center gap-2">
                    {hasBrowserKey && (
                      <Badge severity="green">
                        <Check className="w-3 h-3 mr-1" />
                        Browser
                      </Badge>
                    )}
                    {hasServerKey && (
                      <Badge severity="green">
                        <Check className="w-3 h-3 mr-1" />
                        .env
                      </Badge>
                    )}
                    {!hasBrowserKey && !hasServerKey && (
                      <Badge severity="yellow">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        Not configured
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Key input */}
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      placeholder={
                        hasBrowserKey
                          ? '••••••••••••••••••••'
                          : 'Enter your API key...'
                      }
                      className="w-full bg-surface-700 border border-surface-600 rounded-lg p-3 pr-10 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:border-partyA font-mono text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-200"
                    >
                      {showApiKey ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <Button
                    variant="primary"
                    onClick={handleSaveApiKey}
                    disabled={!apiKeyInput.trim() || savingKey}
                    leftIcon={
                      savingKey ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Check className="w-4 h-4" />
                      )
                    }
                  >
                    Save
                  </Button>
                  {hasBrowserKey && (
                    <Button
                      variant="ghost"
                      onClick={handleClearApiKey}
                      className="text-risk-red hover:bg-risk-red/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>

                {/* Help text */}
                <p className="text-xs text-surface-400">
                  {hasBrowserKey
                    ? 'Key stored securely in browser. Enter a new key to replace it.'
                    : hasServerKey
                    ? 'Using key from .env file. You can add a browser-stored key to override.'
                    : `Get your API key from ${getProviderInfo(llmProvider).name}'s website.`}
                </p>
              </div>
            )}

            {/* Test Result */}
            {testResult && (
              <div
                className={`p-3 rounded-lg border ${
                  testResult.success
                    ? 'bg-risk-green/10 border-risk-green/30'
                    : 'bg-risk-red/10 border-risk-red/30'
                }`}
              >
                <div className="flex items-center gap-2">
                  {testResult.success ? (
                    <Check className="w-4 h-4 text-risk-green" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-risk-red" />
                  )}
                  <span
                    className={`text-sm ${
                      testResult.success ? 'text-risk-green' : 'text-risk-red'
                    }`}
                  >
                    {testResult.message}
                  </span>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-700">
              <Button
                variant="secondary"
                onClick={handleTestConnection}
                disabled={testing || (!isConfigured && llmProvider !== 'ollama')}
                leftIcon={
                  testing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : undefined
                }
              >
                {testing ? 'Testing...' : 'Test Connection'}
              </Button>
              <Dialog.Close asChild>
                <Button variant="primary">Done</Button>
              </Dialog.Close>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
