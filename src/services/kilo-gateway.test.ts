import { afterEach, describe, expect, it, vi } from 'vitest';
import { createKiloChatCompletion, listKiloModels } from './kilo-gateway';

afterEach(() => vi.unstubAllGlobals());

describe('Kilo Gateway adapter', () => {
  it('loads and validates the public model catalog', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      data: [
        { id: 'provider/model-a', name: 'Model A', context_length: 64000 },
        { id: '', name: 'Invalid' },
        null,
      ],
    }), { status: 200 }));
    const models = await listKiloModels(fetchMock);

    expect(fetchMock).toHaveBeenCalledWith('https://ai-gateway.kilo.ai/api/v1/models');
    expect(models).toEqual([{ id: 'provider/model-a', name: 'Model A', context_length: 64000 }]);
  });

  it('sends chat completions with bearer auth and a deny-data-collection preference', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      model: 'provider/model-a',
      choices: [{ message: { content: '  Resultado  ' } }],
      usage: { prompt_tokens: 12, completion_tokens: 8, total_tokens: 20 },
    }), { status: 200 }));

    const result = await createKiloChatCompletion({
      apiKey: 'secret-test-key',
      model: 'provider/model-a',
      messages: [{ role: 'user', content: 'Teste' }],
      fetchImpl: fetchMock,
    });

    const call = fetchMock.mock.calls[0];
    expect(call).toBeDefined();
    const url = call?.[0];
    const init = call?.[1];
    expect(String(url)).toBe('https://ai-gateway.kilo.ai/api/v1/chat/completions');
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer secret-test-key');
    expect(JSON.parse(String(init?.body))).toMatchObject({
      model: 'provider/model-a',
      stream: false,
      provider: { data_collection: 'deny' },
    });
    expect(result.content).toBe('Resultado');
    expect(result.usage?.total_tokens).toBe(20);
  });

  it('can explicitly allow upstream data collection when the user opts in', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      model: 'provider/model-a',
      choices: [{ message: { content: 'OK' } }],
    }), { status: 200 }));

    await createKiloChatCompletion({
      apiKey: 'secret-test-key',
      model: 'provider/model-a',
      messages: [{ role: 'user', content: 'Teste' }],
      dataCollection: 'allow',
      fetchImpl: fetchMock,
    });

    const init = fetchMock.mock.calls[0]?.[1];
    expect(JSON.parse(String(init?.body))).toMatchObject({
      provider: { data_collection: 'allow' },
    });
  });

  it('surfaces gateway errors without exposing request credentials', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      error: { message: 'Invalid API key' },
    }), { status: 401 }));

    await expect(createKiloChatCompletion({
      apiKey: 'secret-test-key',
      model: 'provider/model-a',
      messages: [{ role: 'user', content: 'Teste' }],
      fetchImpl: fetchMock,
    })).rejects.toThrow('Invalid API key');
  });

  it('rejects empty credentials and model IDs before network access', async () => {
    const fetchMock = vi.fn<typeof fetch>();
    await expect(createKiloChatCompletion({
      apiKey: ' ',
      model: 'provider/model-a',
      messages: [{ role: 'user', content: 'Teste' }],
      fetchImpl: fetchMock,
    })).rejects.toThrow('Informe sua chave');
    await expect(createKiloChatCompletion({
      apiKey: 'key',
      model: ' ',
      messages: [{ role: 'user', content: 'Teste' }],
      fetchImpl: fetchMock,
    })).rejects.toThrow('ID de um modelo');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
