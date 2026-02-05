/**
 * Groq LLM Client
 *
 * Client for Groq's inference API (fast inference for open models).
 */

import type { LLMClient } from './types';

export class GroqClient implements LLMClient {
  private apiKey: string;
  private model: string;

  constructor(model: string = 'llama-3.3-70b-versatile', apiKey?: string) {
    const key = apiKey || process.env.GROQ_API_KEY;
    if (!key) {
      throw new Error('GROQ_API_KEY environment variable is not set and no API key provided');
    }
    this.apiKey = key;
    this.model = model;
  }

  async complete(prompt: string, systemPrompt: string): Promise<string> {
    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt },
          ],
          max_tokens: 4096,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Groq API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || '';
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/models', {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}

export function isGroqConfigured(): boolean {
  return !!process.env.GROQ_API_KEY;
}
