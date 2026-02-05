/**
 * Settings Store
 *
 * Manages application settings including:
 * - LLM provider configuration
 * - Model selection
 * - API key management (encrypted in browser storage)
 * - Ollama base URL (for local inference)
 */

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import {
  setSecureItem,
  getSecureItem,
  removeSecureItem,
  hasSecureItem,
} from '@/lib/secureStorage';

export type LLMProvider =
  | 'anthropic'
  | 'openai'
  | 'google'
  | 'groq'
  | 'openrouter'
  | 'ollama';

interface ProviderModels {
  provider: LLMProvider;
  models: { id: string; name: string; description?: string }[];
}

// Available models by provider
export const PROVIDER_MODELS: ProviderModels[] = [
  {
    provider: 'anthropic',
    models: [
      { id: 'claude-sonnet-4-20250514', name: 'Claude Sonnet 4', description: 'Fast, intelligent model for most tasks' },
      { id: 'claude-opus-4-20250514', name: 'Claude Opus 4', description: 'Most capable model for complex tasks' },
      { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku', description: 'Fastest model, good for simple tasks' },
    ],
  },
  {
    provider: 'openai',
    models: [
      { id: 'gpt-4o', name: 'GPT-4o', description: 'Most capable GPT model' },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', description: 'Faster, more affordable' },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', description: 'Previous generation GPT-4' },
    ],
  },
  {
    provider: 'google',
    models: [
      { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', description: 'Fast multimodal model' },
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', description: 'Most capable Gemini model' },
    ],
  },
  {
    provider: 'groq',
    models: [
      { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B', description: 'High quality open model' },
      { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B', description: 'Fast mixture of experts' },
    ],
  },
  {
    provider: 'openrouter',
    models: [
      { id: 'anthropic/claude-sonnet-4', name: 'Claude Sonnet 4 (via OpenRouter)' },
      { id: 'openai/gpt-4o', name: 'GPT-4o (via OpenRouter)' },
      { id: 'google/gemini-pro-1.5', name: 'Gemini 1.5 Pro (via OpenRouter)' },
      { id: 'meta-llama/llama-3.3-70b-instruct', name: 'Llama 3.3 70B (via OpenRouter)' },
    ],
  },
  {
    provider: 'ollama',
    models: [
      { id: 'gpt-oss:120b-cloud', name: 'GPT-OSS 120B Cloud', description: 'Fast cloud-hosted model (recommended)' },
      { id: 'llama3.3', name: 'Llama 3.3', description: 'Local Llama model' },
      { id: 'qwen2.5', name: 'Qwen 2.5', description: 'Alibaba\'s Qwen model' },
      { id: 'mistral', name: 'Mistral', description: 'Mistral 7B' },
      { id: 'codellama', name: 'Code Llama', description: 'Optimized for code' },
    ],
  },
];

// Providers that require API keys
export const PROVIDERS_REQUIRING_API_KEY: LLMProvider[] = [
  'anthropic',
  'openai',
  'google',
  'groq',
  'openrouter',
];

interface SettingsState {
  // LLM Configuration
  llmProvider: LLMProvider;
  llmModel: string;
  ollamaBaseUrl: string;

  // API Keys status (whether they're set in browser storage)
  // The actual keys are stored encrypted, not in Zustand
  apiKeyStatus: Record<LLMProvider, boolean>;

  // Available Ollama models (fetched dynamically)
  availableOllamaModels: string[];

  // Provider API key status from server (.env)
  providerStatus: Record<LLMProvider, boolean>;

  // Loading state for API key operations
  isLoadingKeys: boolean;

  // Hydration state - true after localStorage values are loaded
  _hasHydrated: boolean;

  // Actions
  setProvider: (provider: LLMProvider) => void;
  setModel: (model: string) => void;
  setOllamaBaseUrl: (url: string) => void;
  setAvailableOllamaModels: (models: string[]) => void;
  setProviderStatus: (status: Record<LLMProvider, boolean>) => void;
  setHasHydrated: (state: boolean) => void;

  // API Key management
  setApiKey: (provider: LLMProvider, key: string) => Promise<void>;
  clearApiKey: (provider: LLMProvider) => void;
  getApiKey: (provider: LLMProvider) => Promise<string | null>;
  loadApiKeyStatus: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>()(
  devtools(
    persist(
      (set, get) => ({
        // Default values - Ollama with cloud model for easy out-of-box experience
        llmProvider: 'ollama',
        llmModel: 'gpt-oss:120b-cloud',
        ollamaBaseUrl: 'http://localhost:11434',
        apiKeyStatus: {
          anthropic: false,
          openai: false,
          google: false,
          groq: false,
          openrouter: false,
          ollama: false, // Ollama doesn't need a key
        },
        availableOllamaModels: [],
        providerStatus: {
          anthropic: false,
          openai: false,
          google: false,
          groq: false,
          openrouter: false,
          ollama: false,
        },
        isLoadingKeys: false,
        _hasHydrated: false,

        // Actions
        setHasHydrated: (state) => {
          set({ _hasHydrated: state });
        },
        setProvider: (provider) => {
          const currentState = get();

          // If provider hasn't changed, don't reset anything
          if (currentState.llmProvider === provider) {
            return;
          }

          // When changing provider, set default model for that provider
          const providerConfig = PROVIDER_MODELS.find(p => p.provider === provider);
          const defaultModel = providerConfig?.models[0]?.id || '';

          set({
            llmProvider: provider,
            llmModel: defaultModel,
          });
        },

        setModel: (model) => {
          set({ llmModel: model });
        },

        setOllamaBaseUrl: (url) => {
          set({ ollamaBaseUrl: url });
        },

        setAvailableOllamaModels: (models) => {
          set({ availableOllamaModels: models });
        },

        setProviderStatus: (status) => {
          set({ providerStatus: status });
        },

        // API Key management
        setApiKey: async (provider, key) => {
          if (!key.trim()) {
            get().clearApiKey(provider);
            return;
          }

          // Store encrypted key
          await setSecureItem(`apikey_${provider}`, key);

          // Update status
          set((state) => ({
            apiKeyStatus: {
              ...state.apiKeyStatus,
              [provider]: true,
            },
          }));
        },

        clearApiKey: (provider) => {
          removeSecureItem(`apikey_${provider}`);

          set((state) => ({
            apiKeyStatus: {
              ...state.apiKeyStatus,
              [provider]: false,
            },
          }));
        },

        getApiKey: async (provider) => {
          return getSecureItem(`apikey_${provider}`);
        },

        loadApiKeyStatus: async () => {
          set({ isLoadingKeys: true });

          const status: Record<LLMProvider, boolean> = {
            anthropic: false,
            openai: false,
            google: false,
            groq: false,
            openrouter: false,
            ollama: false,
          };

          // Check each provider
          for (const provider of PROVIDERS_REQUIRING_API_KEY) {
            status[provider] = hasSecureItem(`apikey_${provider}`);
          }

          set({
            apiKeyStatus: status,
            isLoadingKeys: false,
          });
        },
      }),
      {
        name: 'indemnification-settings',
        partialize: (state) => ({
          llmProvider: state.llmProvider,
          llmModel: state.llmModel,
          ollamaBaseUrl: state.ollamaBaseUrl,
          // Note: apiKeyStatus is derived from secure storage, not persisted here
        }),
        onRehydrateStorage: () => (state) => {
          state?.setHasHydrated(true);
        },
      }
    ),
    { name: 'SettingsStore' }
  )
);

/**
 * Hook to get models for the current provider
 */
export function useCurrentProviderModels(): { id: string; name: string; description?: string }[] {
  const provider = useSettingsStore((state) => state.llmProvider);
  const availableOllamaModels = useSettingsStore((state) => state.availableOllamaModels);

  if (provider === 'ollama' && availableOllamaModels.length > 0) {
    // Use dynamically fetched Ollama models
    return availableOllamaModels.map(m => ({ id: m, name: m }));
  }

  const config = PROVIDER_MODELS.find(p => p.provider === provider);
  return config?.models || [];
}

/**
 * Hook to check if the current provider is configured
 * Checks both browser-stored keys and server-side .env keys
 */
export function useIsProviderConfigured(): boolean {
  const provider = useSettingsStore((state) => state.llmProvider);
  const apiKeyStatus = useSettingsStore((state) => state.apiKeyStatus);
  const providerStatus = useSettingsStore((state) => state.providerStatus);

  if (provider === 'ollama') {
    // Ollama is "configured" if we can reach it (no API key needed)
    return providerStatus.ollama;
  }

  // Provider is configured if either browser key or server key exists
  return apiKeyStatus[provider] || providerStatus[provider];
}

/**
 * Hook to check if the store has been hydrated from localStorage
 */
export function useSettingsHydrated(): boolean {
  return useSettingsStore((state) => state._hasHydrated);
}

/**
 * Get provider display info
 */
export function getProviderInfo(provider: LLMProvider): {
  name: string;
  description: string;
  requiresApiKey: boolean;
} {
  const info: Record<LLMProvider, { name: string; description: string; requiresApiKey: boolean }> = {
    anthropic: {
      name: 'Anthropic',
      description: 'Claude models from Anthropic',
      requiresApiKey: true,
    },
    openai: {
      name: 'OpenAI',
      description: 'GPT models from OpenAI',
      requiresApiKey: true,
    },
    google: {
      name: 'Google AI',
      description: 'Gemini models from Google',
      requiresApiKey: true,
    },
    groq: {
      name: 'Groq',
      description: 'Fast inference for open models',
      requiresApiKey: true,
    },
    openrouter: {
      name: 'OpenRouter',
      description: 'Routes to multiple providers',
      requiresApiKey: true,
    },
    ollama: {
      name: 'Ollama',
      description: 'Local inference (no API key required)',
      requiresApiKey: false,
    },
  };

  return info[provider];
}
