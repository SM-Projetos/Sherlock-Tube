export const KILO_GATEWAY_BASE_URL = 'https://ai-gateway.kilo.ai/api/v1';

export interface KiloModel {
  id: string;
  name?: string;
  context_length?: number;
}

export interface KiloChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface KiloChatOptions {
  apiKey: string;
  model: string;
  messages: KiloChatMessage[];
  maxTokens?: number;
  temperature?: number;
  dataCollection?: 'allow' | 'deny';
  fetchImpl?: typeof fetch;
}

function getErrorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    const error = record.error;
    if (typeof error === 'string') return error;
    if (error && typeof error === 'object') {
      const message = (error as Record<string, unknown>).message;
      if (typeof message === 'string') return message;
    }
    if (typeof record.message === 'string') return record.message;
  }
  return fallback;
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/** Lists the shared Kilo Gateway model catalog. This endpoint does not require a key. */
export async function listKiloModels(
  fetchImpl: typeof fetch = fetch,
): Promise<KiloModel[]> {
  const response = await fetchImpl(`${KILO_GATEWAY_BASE_URL}/models`);
  const payload = await readJson(response);

  if (!response.ok) {
    throw new Error(getErrorMessage(payload, `Falha ao carregar modelos (HTTP ${response.status}).`));
  }

  if (!payload || typeof payload !== 'object' || !Array.isArray((payload as { data?: unknown }).data)) {
    throw new Error('O catálogo do Kilo Gateway retornou um formato inesperado.');
  }

  return (payload as { data: unknown[] }).data.flatMap((item): KiloModel[] => {
    if (!item || typeof item !== 'object') return [];
    const model = item as Record<string, unknown>;
    if (typeof model.id !== 'string' || !model.id.trim()) return [];
    return [{
      id: model.id,
      ...(typeof model.name === 'string' ? { name: model.name } : {}),
      ...(typeof model.context_length === 'number' ? { context_length: model.context_length } : {}),
    }];
  });
}

/** Makes one non-streaming OpenAI-compatible chat completion through Kilo Gateway. */
export async function createKiloChatCompletion({
  apiKey,
  model,
  messages,
  maxTokens = 1200,
  temperature = 0.4,
  dataCollection = 'deny',
  fetchImpl = fetch,
}: KiloChatOptions): Promise<{ content: string; model: string; usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number } }> {
  if (!apiKey.trim()) throw new Error('Informe sua chave do Kilo Gateway.');
  if (!model.trim()) throw new Error('Selecione ou informe o ID de um modelo.');
  if (messages.length === 0) throw new Error('A conversa não pode estar vazia.');

  const response = await fetchImpl(`${KILO_GATEWAY_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey.trim()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: model.trim(),
      messages,
      max_tokens: maxTokens,
      temperature,
      stream: false,
      provider: { data_collection: dataCollection },
    }),
  });

  const payload = await readJson(response);
  if (!response.ok) {
    throw new Error(getErrorMessage(payload, `Falha no Kilo Gateway (HTTP ${response.status}).`));
  }

  if (!payload || typeof payload !== 'object') {
    throw new Error('O Kilo Gateway retornou uma resposta inválida.');
  }

  const result = payload as {
    model?: unknown;
    choices?: Array<{ message?: { content?: unknown } }>;
    usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
  };
  const content = result.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('O modelo não retornou texto. Verifique o modelo e tente novamente.');
  }

  return {
    content: content.trim(),
    model: typeof result.model === 'string' ? result.model : model,
    ...(result.usage ? { usage: result.usage } : {}),
  };
}
