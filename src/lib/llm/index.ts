/**
 * LLM Client Factory
 *
 * Creates the appropriate LLM client based on provider configuration.
 */

export type { LLMClient, LLMProvider, LLMConfig } from './types';

import { AnthropicClient, isAnthropicConfigured } from './anthropic';
import { OpenAIClient, isOpenAIConfigured } from './openai';
import { GoogleClient, isGoogleConfigured } from './google';
import { GroqClient, isGroqConfigured } from './groq';
import { OpenRouterClient, isOpenRouterConfigured } from './openrouter';
import { OllamaClient, isOllamaConfigured, getOllamaModels } from './ollama';
import type { LLMClient, LLMProvider } from './types';

export interface CreateClientOptions {
  model?: string;
  baseUrl?: string;
  apiKey?: string;
}

/**
 * Create an LLM client for the specified provider
 */
export function createLLMClient(
  provider: LLMProvider,
  options: CreateClientOptions = {}
): LLMClient {
  switch (provider) {
    case 'anthropic':
      return new AnthropicClient(options.model, options.apiKey);
    case 'openai':
      return new OpenAIClient(options.model, options.apiKey);
    case 'google':
      return new GoogleClient(options.model, options.apiKey);
    case 'groq':
      return new GroqClient(options.model, options.apiKey);
    case 'openrouter':
      return new OpenRouterClient(options.model, options.apiKey);
    case 'ollama':
      return new OllamaClient(options.model, options.baseUrl);
    default:
      throw new Error(`Unknown LLM provider: ${provider}`);
  }
}

/**
 * Get the configuration status of all providers
 */
export async function getProviderStatus(): Promise<Record<LLMProvider, boolean>> {
  const ollamaStatus = await isOllamaConfigured();

  return {
    anthropic: isAnthropicConfigured(),
    openai: isOpenAIConfigured(),
    google: isGoogleConfigured(),
    groq: isGroqConfigured(),
    openrouter: isOpenRouterConfigured(),
    ollama: ollamaStatus,
  };
}

/**
 * Get available models for Ollama
 */
export { getOllamaModels };

/**
 * Get the default provider based on available API keys
 */
export async function getDefaultProvider(): Promise<LLMProvider> {
  // Check providers in order of preference
  if (isAnthropicConfigured()) return 'anthropic';
  if (isOpenAIConfigured()) return 'openai';
  if (isGoogleConfigured()) return 'google';
  if (isGroqConfigured()) return 'groq';
  if (isOpenRouterConfigured()) return 'openrouter';
  if (await isOllamaConfigured()) return 'ollama';

  // Default to anthropic even if not configured
  return 'anthropic';
}
