// AI chat client: one entry point, many providers, graceful fallback.
//
// aiChat() walks the configured chat providers in priority order
// (providers.ts). Each provider is called through the adapter for its
// API shape. Any failure — no key, network error, timeout, bad status —
// moves to the next provider. If none answer, aiChat returns null and
// callers fall back to the on-device heuristics in localAI.ts, so every
// AI feature keeps working with zero keys configured.

import {
  AIProvider,
  configuredChatProviders,
  getProviderApiKey,
  resolveChatProvider,
} from './providers';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatResult {
  text: string;
  providerId: string;
  providerName: string;
  model: string;
}

export interface ChatOptions {
  preferredProviderId?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 20000;

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function systemAndTurns(messages: ChatMessage[]): { system: string; turns: ChatMessage[] } {
  const system = messages.filter((m) => m.role === 'system').map((m) => m.content).join('\n');
  const turns = messages.filter((m) => m.role !== 'system');
  return { system, turns };
}

async function callOpenAiCompatible(provider: AIProvider, key: string, messages: ChatMessage[], opts: ChatOptions): Promise<string> {
  const res = await fetchWithTimeout(`${provider.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: opts.model || provider.defaultModel,
      messages,
      temperature: opts.temperature ?? 0.7,
      max_tokens: opts.maxTokens ?? 600,
    }),
  }, opts.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  if (!res.ok) throw new Error(`${provider.id} HTTP ${res.status}`);
  const json: any = await res.json();
  const text = json?.choices?.[0]?.message?.content;
  if (!text) throw new Error(`${provider.id} empty response`);
  return String(text);
}

async function callAnthropic(provider: AIProvider, key: string, messages: ChatMessage[], opts: ChatOptions): Promise<string> {
  const { system, turns } = systemAndTurns(messages);
  const res = await fetchWithTimeout(`${provider.baseUrl}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: opts.model || provider.defaultModel,
      system: system || undefined,
      messages: turns.map((m) => ({ role: m.role, content: m.content })),
      temperature: opts.temperature ?? 0.7,
      max_tokens: opts.maxTokens ?? 600,
    }),
  }, opts.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  if (!res.ok) throw new Error(`${provider.id} HTTP ${res.status}`);
  const json: any = await res.json();
  const text = (json?.content || []).filter((b: any) => b.type === 'text').map((b: any) => b.text).join('');
  if (!text) throw new Error(`${provider.id} empty response`);
  return text;
}

async function callGemini(provider: AIProvider, key: string, messages: ChatMessage[], opts: ChatOptions): Promise<string> {
  const { system, turns } = systemAndTurns(messages);
  const model = opts.model || provider.defaultModel;
  const res = await fetchWithTimeout(
    `${provider.baseUrl}/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: system ? { parts: [{ text: system }] } : undefined,
        contents: turns.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        generationConfig: { temperature: opts.temperature ?? 0.7, maxOutputTokens: opts.maxTokens ?? 600 },
      }),
    },
    opts.timeoutMs ?? DEFAULT_TIMEOUT_MS,
  );
  if (!res.ok) throw new Error(`${provider.id} HTTP ${res.status}`);
  const json: any = await res.json();
  const text = (json?.candidates?.[0]?.content?.parts || []).map((p: any) => p.text || '').join('');
  if (!text) throw new Error(`${provider.id} empty response`);
  return text;
}

async function callCohere(provider: AIProvider, key: string, messages: ChatMessage[], opts: ChatOptions): Promise<string> {
  const res = await fetchWithTimeout(`${provider.baseUrl}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: opts.model || provider.defaultModel,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      temperature: opts.temperature ?? 0.7,
      max_tokens: opts.maxTokens ?? 600,
    }),
  }, opts.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  if (!res.ok) throw new Error(`${provider.id} HTTP ${res.status}`);
  const json: any = await res.json();
  const text = (json?.message?.content || []).filter((b: any) => b.type === 'text').map((b: any) => b.text).join('');
  if (!text) throw new Error(`${provider.id} empty response`);
  return text;
}

async function callReplicate(provider: AIProvider, key: string, messages: ChatMessage[], opts: ChatOptions): Promise<string> {
  const { system, turns } = systemAndTurns(messages);
  const prompt = turns.map((m) => `${m.role}: ${m.content}`).join('\n');
  const res = await fetchWithTimeout(`${provider.baseUrl}/models/${provider.defaultModel}/predictions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
      Prefer: 'wait',
    },
    body: JSON.stringify({
      input: { prompt, system_prompt: system || undefined, max_tokens: opts.maxTokens ?? 600, temperature: opts.temperature ?? 0.7 },
    }),
  }, opts.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  if (!res.ok) throw new Error(`${provider.id} HTTP ${res.status}`);
  const json: any = await res.json();
  const output = json?.output;
  const text = Array.isArray(output) ? output.join('') : typeof output === 'string' ? output : '';
  if (!text) throw new Error(`${provider.id} empty response`);
  return text;
}

async function callProvider(provider: AIProvider, messages: ChatMessage[], opts: ChatOptions): Promise<string> {
  const key = getProviderApiKey(provider.id);
  if (!key) throw new Error(`${provider.id} not configured`);
  switch (provider.shape) {
    case 'openai': return callOpenAiCompatible(provider, key, messages, opts);
    case 'anthropic': return callAnthropic(provider, key, messages, opts);
    case 'gemini': return callGemini(provider, key, messages, opts);
    case 'cohere': return callCohere(provider, key, messages, opts);
    case 'replicate': return callReplicate(provider, key, messages, opts);
    default: throw new Error(`${provider.id} shape ${provider.shape} is not a chat shape`);
  }
}

/**
 * Send a chat completion through the first provider that answers.
 * Returns null when no provider is configured or all fail — callers
 * MUST handle null with a local fallback.
 */
export async function aiChat(messages: ChatMessage[], opts: ChatOptions = {}): Promise<ChatResult | null> {
  const ordered: AIProvider[] = [];
  const preferred = resolveChatProvider(opts.preferredProviderId);
  if (preferred) ordered.push(preferred);
  for (const p of configuredChatProviders()) {
    if (!ordered.some((o) => o.id === p.id)) ordered.push(p);
  }
  if (ordered.length === 0) return null;

  for (const provider of ordered) {
    try {
      const text = await callProvider(provider, messages, opts);
      return { text, providerId: provider.id, providerName: provider.name, model: opts.model || provider.defaultModel };
    } catch {
      // fall through to the next configured provider
    }
  }
  return null;
}

/** Extract the first JSON object from a model reply, or null. */
export function extractJson(text: string): Record<string, unknown> | null {
  if (!text) return null;
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** aiChat + JSON extraction in one step. Returns null on any failure. */
export async function aiChatJson(
  messages: ChatMessage[],
  opts: ChatOptions = {},
): Promise<{ data: Record<string, unknown>; providerId: string } | null> {
  const result = await aiChat(messages, opts);
  if (!result) return null;
  const data = extractJson(result.text);
  if (!data) return null;
  return { data, providerId: result.providerId };
}
