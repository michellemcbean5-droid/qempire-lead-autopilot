// Multi-provider AI registry — 10 providers, config-driven.
//
// Every provider reads its API key from app configuration ONLY:
//   1. a runtime override (setProviderApiKey — e.g. a future Settings
//      screen storing the user's own key), then
//   2. `extra.aiKeys.<id>` in app.json / app.config (shipped EMPTY —
//      placeholders only), then
//   3. unconfigured → the provider is skipped and the fallback chain
//      moves on, ending at the on-device heuristics in localAI.ts.
//
// NO real key is ever hardcoded in this file or anywhere in the app.

import Constants from 'expo-constants';

export type ProviderKind = 'chat' | 'image';
export type ApiShape = 'openai' | 'anthropic' | 'gemini' | 'cohere' | 'replicate' | 'stability';

export interface AIProvider {
  id: string;
  name: string;
  kind: ProviderKind;
  shape: ApiShape;
  baseUrl: string;
  defaultModel: string;
  /** Name of the config slot that holds this provider's key. */
  keySlot: string;
}

export const AI_PROVIDERS: AIProvider[] = [
  { id: 'openai',      name: 'OpenAI',            kind: 'chat',  shape: 'openai',    baseUrl: 'https://api.openai.com/v1',                 defaultModel: 'gpt-4o-mini',                          keySlot: 'openai' },
  { id: 'anthropic',   name: 'Anthropic Claude',  kind: 'chat',  shape: 'anthropic', baseUrl: 'https://api.anthropic.com/v1',              defaultModel: 'claude-3-5-haiku-latest',              keySlot: 'anthropic' },
  { id: 'gemini',      name: 'Google Gemini',     kind: 'chat',  shape: 'gemini',    baseUrl: 'https://generativelanguage.googleapis.com/v1beta', defaultModel: 'gemini-1.5-flash',              keySlot: 'gemini' },
  { id: 'mistral',     name: 'Mistral AI',        kind: 'chat',  shape: 'openai',    baseUrl: 'https://api.mistral.ai/v1',                 defaultModel: 'mistral-small-latest',                 keySlot: 'mistral' },
  { id: 'groq',        name: 'Groq',              kind: 'chat',  shape: 'openai',    baseUrl: 'https://api.groq.com/openai/v1',            defaultModel: 'llama-3.1-8b-instant',                 keySlot: 'groq' },
  { id: 'deepseek',    name: 'DeepSeek',          kind: 'chat',  shape: 'openai',    baseUrl: 'https://api.deepseek.com/v1',               defaultModel: 'deepseek-chat',                        keySlot: 'deepseek' },
  { id: 'cohere',      name: 'Cohere',            kind: 'chat',  shape: 'cohere',    baseUrl: 'https://api.cohere.com/v2',                 defaultModel: 'command-r',                            keySlot: 'cohere' },
  { id: 'huggingface', name: 'Hugging Face',      kind: 'chat',  shape: 'openai',    baseUrl: 'https://router.huggingface.co/v1',          defaultModel: 'meta-llama/Llama-3.1-8B-Instruct',     keySlot: 'huggingface' },
  { id: 'stability',   name: 'Stability AI',      kind: 'image', shape: 'stability', baseUrl: 'https://api.stability.ai/v2beta',           defaultModel: 'stable-image-core',                    keySlot: 'stability' },
  { id: 'replicate',   name: 'Replicate',         kind: 'chat',  shape: 'replicate', baseUrl: 'https://api.replicate.com/v1',              defaultModel: 'meta/meta-llama-3-8b-instruct',        keySlot: 'replicate' },
];

/** Priority order for chat fallback: first configured provider wins. */
export const CHAT_PRIORITY: string[] = [
  'openai', 'anthropic', 'gemini', 'mistral', 'groq', 'deepseek', 'cohere', 'huggingface', 'replicate',
];

const runtimeKeys = new Map<string, string>();

/** Set a provider key at runtime (user-entered in Settings). Never persisted here. */
export function setProviderApiKey(providerId: string, key: string): void {
  if (key && key.trim()) runtimeKeys.set(providerId, key.trim());
  else runtimeKeys.delete(providerId);
}

export function clearProviderApiKeys(): void {
  runtimeKeys.clear();
}

function configKeys(): Record<string, string> {
  const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, unknown>;
  const aiKeys = (extra.aiKeys ?? {}) as Record<string, unknown>;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(aiKeys)) {
    if (typeof v === 'string') out[k] = v;
  }
  return out;
}

/** Placeholder values that must never be treated as real keys. */
function isPlaceholder(key: string): boolean {
  const k = key.trim().toLowerCase();
  return k.length === 0 || k.startsWith('your_') || k.includes('placeholder') || k === 'xxx';
}

/** Resolve a provider's API key from runtime override or app config. */
export function getProviderApiKey(providerId: string): string | null {
  const runtime = runtimeKeys.get(providerId);
  if (runtime && !isPlaceholder(runtime)) return runtime;
  const fromConfig = configKeys()[providerId];
  if (fromConfig && !isPlaceholder(fromConfig)) return fromConfig;
  return null;
}

export function getProvider(providerId: string): AIProvider | undefined {
  return AI_PROVIDERS.find((p) => p.id === providerId);
}

export function isProviderConfigured(providerId: string): boolean {
  return getProviderApiKey(providerId) !== null;
}

/** All chat providers that currently have a usable key, in priority order. */
export function configuredChatProviders(): AIProvider[] {
  return CHAT_PRIORITY
    .map((id) => getProvider(id))
    .filter((p): p is AIProvider => !!p && isProviderConfigured(p.id));
}

/** First configured chat provider, or null when the app must work offline/local. */
export function resolveChatProvider(preferredId?: string): AIProvider | null {
  if (preferredId) {
    const preferred = getProvider(preferredId);
    if (preferred && preferred.kind === 'chat' && isProviderConfigured(preferred.id)) return preferred;
  }
  const configured = configuredChatProviders();
  return configured.length > 0 ? configured[0] : null;
}
