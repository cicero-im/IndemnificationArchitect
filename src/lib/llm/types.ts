/**
 * LLM Client Types
 *
 * Defines the interface that all LLM provider clients must implement.
 */

export interface LLMClient {
  /**
   * Generate a completion from the LLM
   * @param prompt The user prompt
   * @param systemPrompt The system prompt/instructions
   * @returns The generated text response
   */
  complete(prompt: string, systemPrompt: string): Promise<string>;

  /**
   * Test the connection to the LLM provider
   * @returns True if connection is successful
   */
  testConnection(): Promise<boolean>;
}

export type LLMProvider =
  | 'anthropic'
  | 'openai'
  | 'google'
  | 'groq'
  | 'openrouter'
  | 'ollama';

export interface LLMConfig {
  provider: LLMProvider;
  model: string;
  apiKey?: string;
  baseUrl?: string;
}

export interface LLMClientOptions {
  model?: string;
  apiKey?: string;
  baseUrl?: string;
}
