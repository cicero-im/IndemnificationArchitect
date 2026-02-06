/**
 * Smooth API Route
 *
 * POST: Takes assembled clause fragments and returns professionally smoothed text
 */

import { NextResponse } from 'next/server';
import { createLLMClient, type LLMProvider } from '@/lib/llm';

const SMOOTHING_SYSTEM_PROMPT = `You are a legal drafting assistant specializing in commercial contracts. Your task is to transform assembled clause fragments into a single, professionally drafted indemnification provision.

CRITICAL RULES:
1. Maintain the exact legal substance of every fragment - do not add, remove, or modify any substantive terms
2. Ensure grammatical flow and professional legal style
3. Use consistent defined terms throughout
4. Use gender-neutral language (e.g., "the Party" not "he/she")
5. Number sections per the provided structure
6. Preserve all cross-references and defined terms exactly as provided
7. Do not add any commentary, explanations, or notes - output only the polished clause text
8. Maintain the hierarchical section structure provided

Output the complete, polished indemnification clause ready for inclusion in a commercial agreement.`;

interface SmoothRequest {
  assembledClause: string;
  sections?: { id: string; title: string; sectionNumber: string }[];
  definedTerms?: Record<string, string>;
  provider?: LLMProvider;
  model?: string;
  ollamaBaseUrl?: string;
  apiKey?: string;
}

export async function POST(request: Request) {
  try {
    const body: SmoothRequest = await request.json();
    const {
      assembledClause,
      sections,
      definedTerms,
      provider = 'anthropic',
      model,
      ollamaBaseUrl,
      apiKey,
    } = body;

    if (!assembledClause || assembledClause.trim().length === 0) {
      return NextResponse.json(
        { error: 'No clause text provided' },
        { status: 400 }
      );
    }

    // Build the prompt
    let prompt = `Please polish the following assembled indemnification clause fragments into professionally drafted legal text:\n\n`;
    prompt += `--- ASSEMBLED FRAGMENTS ---\n${assembledClause}\n--- END FRAGMENTS ---\n\n`;

    if (sections && sections.length > 0) {
      prompt += `--- SECTION STRUCTURE ---\n`;
      for (const section of sections) {
        prompt += `${section.sectionNumber} ${section.title}\n`;
      }
      prompt += `--- END STRUCTURE ---\n\n`;
    }

    if (definedTerms && Object.keys(definedTerms).length > 0) {
      prompt += `--- DEFINED TERMS ---\n`;
      for (const [term, definition] of Object.entries(definedTerms)) {
        prompt += `"${term}" means ${definition}\n`;
      }
      prompt += `--- END DEFINED TERMS ---\n\n`;
    }

    prompt += `Transform these fragments into a polished, professional indemnification provision while preserving all substantive legal terms exactly as written.`;

    // Create LLM client and generate
    // For Ollama, use provided URL or fall back to environment variable (important for Docker)
    const effectiveOllamaUrl = ollamaBaseUrl || process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

    const client = createLLMClient(provider, {
      model,
      baseUrl: effectiveOllamaUrl,
      apiKey,
    });

    const smoothedClause = await client.complete(prompt, SMOOTHING_SYSTEM_PROMPT);

    return NextResponse.json({ smoothedClause });
  } catch (error) {
    console.error('Smooth API error:', error);
    return NextResponse.json(
      {
        error: 'Failed to smooth clause',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
