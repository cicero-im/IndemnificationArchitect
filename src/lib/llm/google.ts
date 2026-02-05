/**
 * Google AI LLM Client
 *
 * Client for Google's Gemini models.
 */

import type { LLMClient } from './types';

export class GoogleClient implements LLMClient {
  private apiKey: string;
  private model: string;

  constructor(model: string = 'gemini-2.0-flash', apiKey?: string) {
    const key = apiKey || process.env.GOOGLE_API_KEY;
    if (!key) {
      throw new Error('GOOGLE_API_KEY environment variable is not set and no API key provided');
    }
    this.apiKey = key;
    this.model = model;
  }

  async complete(prompt: string, systemPrompt: string): Promise<string> {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            maxOutputTokens: 4096,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Google AI API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${this.apiKey}`
      );
      return response.ok;
    } catch {
      return false;
    }
  }
}

export function isGoogleConfigured(): boolean {
  return !!process.env.GOOGLE_API_KEY;
}
