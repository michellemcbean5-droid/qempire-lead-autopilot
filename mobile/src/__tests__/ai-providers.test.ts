import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  AI_PROVIDERS,
  CHAT_PRIORITY,
  clearProviderApiKeys,
  configuredChatProviders,
  getProvider,
  getProviderApiKey,
  isProviderConfigured,
  resolveChatProvider,
  setProviderApiKey,
} from '../ai/providers';
import { aiChat, extractJson } from '../ai/aiClient';
import { mockExtra } from './expoConstantsMock';

function okJson(body: unknown) {
  return { ok: true, status: 200, json: () => Promise.resolve(body) };
}

describe('AI provider registry', () => {
  beforeEach(() => {
    clearProviderApiKeys();
    delete mockExtra.aiKeys;
  });

  it('registers exactly 10 providers with unique ids', () => {
    expect(AI_PROVIDERS).toHaveLength(10);
    expect(new Set(AI_PROVIDERS.map((p) => p.id)).size).toBe(10);
  });

  it('includes all 10 required providers', () => {
    const ids = AI_PROVIDERS.map((p) => p.id);
    for (const id of ['openai', 'anthropic', 'gemini', 'mistral', 'groq', 'deepseek', 'cohere', 'huggingface', 'stability', 'replicate']) {
      expect(ids).toContain(id);
    }
  });

  it('every provider has a base URL, model and key slot', () => {
    for (const p of AI_PROVIDERS) {
      expect(p.baseUrl).toMatch(/^https:\/\//);
      expect(p.defaultModel.length).toBeGreaterThan(0);
      expect(p.keySlot).toBe(p.id);
    }
  });

  it('stability is image-kind and excluded from chat priority', () => {
    expect(getProvider('stability')?.kind).toBe('image');
    expect(CHAT_PRIORITY).not.toContain('stability');
    expect(CHAT_PRIORITY).toHaveLength(9);
  });

  it('no provider is configured by default (no hardcoded keys)', () => {
    for (const p of AI_PROVIDERS) {
      expect(getProviderApiKey(p.id)).toBeNull();
      expect(isProviderConfigured(p.id)).toBe(false);
    }
    expect(configuredChatProviders()).toHaveLength(0);
    expect(resolveChatProvider()).toBeNull();
  });

  it('placeholder config values are not treated as keys', () => {
    mockExtra.aiKeys = { openai: 'YOUR_OPENAI_KEY', groq: '' };
    expect(getProviderApiKey('openai')).toBeNull();
    expect(getProviderApiKey('groq')).toBeNull();
  });

  it('reads keys from app config extra.aiKeys', () => {
    mockExtra.aiKeys = { openai: 'sk-config-key-123' };
    expect(getProviderApiKey('openai')).toBe('sk-config-key-123');
    expect(isProviderConfigured('openai')).toBe(true);
  });

  it('runtime keys override config and can be cleared', () => {
    mockExtra.aiKeys = { openai: 'sk-config-key-123' };
    setProviderApiKey('openai', 'sk-runtime-key-456');
    expect(getProviderApiKey('openai')).toBe('sk-runtime-key-456');
    clearProviderApiKeys();
    expect(getProviderApiKey('openai')).toBe('sk-config-key-123');
  });

  it('configured chat providers follow priority order', () => {
    setProviderApiKey('replicate', 'r8_test');
    setProviderApiKey('groq', 'gsk_test');
    setProviderApiKey('openai', 'sk_test');
    expect(configuredChatProviders().map((p) => p.id)).toEqual(['openai', 'groq', 'replicate']);
  });

  it('resolveChatProvider honors a configured preference', () => {
    setProviderApiKey('openai', 'sk_test');
    setProviderApiKey('groq', 'gsk_test');
    expect(resolveChatProvider('groq')?.id).toBe('groq');
    expect(resolveChatProvider('anthropic')?.id).toBe('openai'); // unconfigured preference falls back
    expect(resolveChatProvider()?.id).toBe('openai');
  });
});

describe('aiChat fallback chain', () => {
  beforeEach(() => {
    clearProviderApiKeys();
    delete mockExtra.aiKeys;
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns null when nothing is configured (caller must fall back)', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const result = await aiChat([{ role: 'user', content: 'hi' }]);
    expect(result).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('uses the first configured provider that answers', async () => {
    setProviderApiKey('openai', 'sk_test');
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(okJson({
      choices: [{ message: { content: 'hello from openai' } }],
    }))));
    const result = await aiChat([{ role: 'user', content: 'hi' }]);
    expect(result?.text).toBe('hello from openai');
    expect(result?.providerId).toBe('openai');
  });

  it('falls through to the next provider when the first fails', async () => {
    setProviderApiKey('openai', 'sk_test');
    setProviderApiKey('groq', 'gsk_test');
    const fetchMock = vi.fn((url: string) => {
      if (url.includes('api.openai.com')) return Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({}) });
      return Promise.resolve(okJson({ choices: [{ message: { content: 'hello from groq' } }] }));
    });
    vi.stubGlobal('fetch', fetchMock);
    const result = await aiChat([{ role: 'user', content: 'hi' }]);
    expect(result?.providerId).toBe('groq');
    expect(result?.text).toBe('hello from groq');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('parses anthropic-shaped responses', async () => {
    setProviderApiKey('anthropic', 'sk-ant-test');
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(okJson({
      content: [{ type: 'text', text: 'claude says hi' }],
    }))));
    const result = await aiChat([{ role: 'user', content: 'hi' }]);
    expect(result?.providerId).toBe('anthropic');
    expect(result?.text).toBe('claude says hi');
  });

  it('parses gemini-shaped responses', async () => {
    setProviderApiKey('gemini', 'gemini-test-key');
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(okJson({
      candidates: [{ content: { parts: [{ text: 'gemini ' }, { text: 'says hi' }] } }],
    }))));
    const result = await aiChat([{ role: 'user', content: 'hi' }]);
    expect(result?.providerId).toBe('gemini');
    expect(result?.text).toBe('gemini says hi');
  });

  it('returns null when every configured provider fails', async () => {
    setProviderApiKey('openai', 'sk_test');
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('network down'))));
    const result = await aiChat([{ role: 'user', content: 'hi' }]);
    expect(result).toBeNull();
  });
});

describe('extractJson', () => {
  it('extracts a bare JSON object', () => {
    expect(extractJson('{"score": 80}')).toEqual({ score: 80 });
  });
  it('extracts JSON embedded in prose', () => {
    expect(extractJson('Here is the result: {"score": 42, "summary": "ok"} done')).toEqual({ score: 42, summary: 'ok' });
  });
  it('returns null for non-JSON', () => {
    expect(extractJson('no json here')).toBeNull();
    expect(extractJson('')).toBeNull();
  });
});
