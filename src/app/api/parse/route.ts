/**
 * Parse API Route
 *
 * POST: Analyzes an existing indemnification clause and maps it to component positions
 */

import { NextResponse } from 'next/server';
import { createLLMClient, type LLMProvider } from '@/lib/llm';
import componentsData from '@/data/components.json';
import type { Component, ParsedClauseResult } from '@/types';

const components = componentsData as Component[];

// Build the component taxonomy for the prompt
function buildTaxonomyPrompt(): string {
  let prompt = '';

  for (const component of components) {
    prompt += `\n## ${component.id}: ${component.name}\n`;
    prompt += `Description: ${component.description}\n`;
    prompt += `Positions:\n`;

    for (const pos of component.positions) {
      prompt += `  - Position ${pos.index}: ${pos.label}\n`;
      prompt += `    Party A impact: ${pos.partyAImpact}\n`;
      prompt += `    Party B impact: ${pos.partyBImpact}\n`;
    }
  }

  return prompt;
}

const PARSING_SYSTEM_PROMPT = `You are a legal analysis assistant specializing in indemnification clauses. Your task is to analyze an indemnification clause and map its provisions to a standardized component taxonomy.

For each component, determine:
1. enabled: Is this component present in the clause? (true/false)
2. position: Which position (0 to max) best matches the clause language?
3. confidence: How confident are you in this mapping? (0.0 to 1.0)
4. excerpt: The specific text from the clause that maps to this component (empty if not present)
5. reasoning: Brief explanation of why you chose this position

IMPORTANT:
- Only mark a component as enabled if it is explicitly addressed in the clause
- Choose the position that most closely matches the clause language
- If unsure between positions, choose the one that errs toward Party A (lower position)
- Set confidence lower if the language is ambiguous
- Include the exact excerpt from the source clause

Return your analysis as a valid JSON object with this structure:
{
  "components": {
    "<componentId>": {
      "enabled": boolean,
      "position": number,
      "confidence": number,
      "excerpt": string,
      "reasoning": string
    }
  },
  "overallBalance": number (0-100, where 0 favors Party A and 100 favors Party B),
  "warnings": string[] (any parsing ambiguities or issues),
  "unmappedText": string[] (clause text that didn't map to any component)
}

Output ONLY the JSON object, no additional text or explanation.`;

interface ParseRequest {
  clauseText: string;
  provider?: LLMProvider;
  model?: string;
  ollamaBaseUrl?: string;
  apiKey?: string;
}

export async function POST(request: Request) {
  try {
    const body: ParseRequest = await request.json();
    const {
      clauseText,
      provider = 'anthropic',
      model,
      ollamaBaseUrl,
      apiKey,
    } = body;

    if (!clauseText || clauseText.trim().length === 0) {
      return NextResponse.json(
        { error: 'No clause text provided' },
        { status: 400 }
      );
    }

    // Build the prompt with taxonomy
    const taxonomy = buildTaxonomyPrompt();
    const prompt = `Analyze the following indemnification clause and map it to the component taxonomy below.

--- COMPONENT TAXONOMY ---
${taxonomy}
--- END TAXONOMY ---

--- CLAUSE TO ANALYZE ---
${clauseText}
--- END CLAUSE ---

Analyze this clause and return a JSON object mapping each component to its position in the clause.`;

    // Create LLM client and generate
    // For Ollama, use provided URL or fall back to environment variable (important for Docker)
    const effectiveOllamaUrl = ollamaBaseUrl || process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

    const client = createLLMClient(provider, {
      model,
      baseUrl: effectiveOllamaUrl,
      apiKey,
    });

    const response = await client.complete(prompt, PARSING_SYSTEM_PROMPT);

    // Parse the JSON response
    let result: ParsedClauseResult;
    try {
      // Try to extract JSON from the response (in case there's extra text)
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      result = JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      console.error('Failed to parse LLM response:', response);
      return NextResponse.json(
        {
          error: 'Failed to parse LLM response',
          details: parseError instanceof Error ? parseError.message : 'Invalid JSON',
        },
        { status: 500 }
      );
    }

    // Validate and fill in missing components
    const validatedComponents: ParsedClauseResult['components'] = {};

    for (const component of components) {
      const parsed = result.components?.[component.id];

      if (parsed) {
        // Validate position is within range
        const maxPosition = component.positions.length - 1;
        const position = Math.min(Math.max(0, parsed.position || 0), maxPosition);

        validatedComponents[component.id] = {
          enabled: !!parsed.enabled,
          position,
          confidence: Math.min(1, Math.max(0, parsed.confidence || 0.5)),
          excerpt: parsed.excerpt || '',
          reasoning: parsed.reasoning || '',
        };
      } else {
        // Component not found in response, mark as disabled
        validatedComponents[component.id] = {
          enabled: false,
          position: component.defaultPosition,
          confidence: 0,
          excerpt: '',
          reasoning: 'Not found in clause',
        };
      }
    }

    const validatedResult: ParsedClauseResult = {
      components: validatedComponents,
      overallBalance: result.overallBalance ?? 50,
      warnings: result.warnings ?? [],
      unmappedText: result.unmappedText ?? [],
    };

    return NextResponse.json(validatedResult);
  } catch (error) {
    console.error('Parse API error:', error);
    return NextResponse.json(
      {
        error: 'Failed to parse clause',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
