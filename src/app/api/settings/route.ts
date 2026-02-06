/**
 * Settings API Route
 *
 * GET: Returns provider configuration status
 * POST: Tests connection with specified provider/model
 */

import { NextResponse } from 'next/server';
import {
  getProviderStatus,
  getOllamaModels,
  createLLMClient,
  type LLMProvider,
} from '@/lib/llm';

export async function GET() {
  try {
    const providerStatus = await getProviderStatus();
    const ollamaModels = await getOllamaModels();

    return NextResponse.json({
      providerStatus,
      ollamaModels,
    });
  } catch (error) {
    console.error('Settings API error:', error);
    return NextResponse.json(
      { error: 'Failed to get provider status' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { provider, model, ollamaBaseUrl, apiKey } = body as {
      provider: LLMProvider;
      model?: string;
      ollamaBaseUrl?: string;
      apiKey?: string;
    };

    // Create client and test connection
    // For Ollama, use provided URL or fall back to environment variable (important for Docker)
    const effectiveOllamaUrl = ollamaBaseUrl || process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

    const client = createLLMClient(provider, {
      model,
      baseUrl: effectiveOllamaUrl,
      apiKey,
    });

    const success = await client.testConnection();

    // Also get updated provider status
    const providerStatus = await getProviderStatus();

    return NextResponse.json({
      success,
      message: success
        ? `Successfully connected to ${provider}`
        : `Failed to connect to ${provider}`,
      providerStatus,
    });
  } catch (error) {
    console.error('Settings test error:', error);
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : 'Connection test failed',
    });
  }
}
