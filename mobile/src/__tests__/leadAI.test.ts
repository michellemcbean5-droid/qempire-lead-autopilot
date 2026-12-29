import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { parseCloudScore, parseDraftText, scoreLeadWithAI, draftOutreachWithAI } from '../ai/leadAI';
import { clamp01, isValidEmail, localLeadScore, localOutreachDraft, scoreBand } from '../ai/localAI';
import { clearProviderApiKeys, setProviderApiKey } from '../ai/providers';

const sampleLead = {
  name: 'Jordan Lee',
  email: 'jordan@acme.com',
  company: 'Acme',
  role: 'CEO',
  industry: 'SaaS',
  website: 'https://acme.com',
  niche: 'AI',
};

describe('parseCloudScore', () => {
  it('accepts a 0-100 numeric score', () => {
    const parsed = parseCloudScore({ score: 82, summary: 'Strong fit', recommendedApproach: 'ROI first' });
    expect(parsed?.score).toBe(82);
    expect(parsed?.summary).toBe('Strong fit');
  });

  it('accepts a string score', () => {
    expect(parseCloudScore({ score: '64' })?.score).toBe(64);
  });

  it('normalizes a 0-1 score', () => {
    expect(parseCloudScore({ score: 0.9 })?.score).toBe(90);
  });

  it('clamps out-of-range scores', () => {
    expect(parseCloudScore({ score: 250 })?.score).toBe(100);
  });

  it('rejects unusable payloads', () => {
    expect(parseCloudScore({})).toBeNull();
    expect(parseCloudScore({ score: 'hot' })).toBeNull();
  });
});

describe('parseDraftText', () => {
  it('splits a Subject: formatted draft', () => {
    const parsed = parseDraftText('Subject: Quick idea for Acme\n\nHi Jordan, ...');
    expect(parsed?.subject).toBe('Quick idea for Acme');
    expect(parsed?.body).toContain('Hi Jordan');
  });

  it('uses a short first line as subject', () => {
    const parsed = parseDraftText('Ideas for Acme growth\nBody starts here and continues.');
    expect(parsed?.subject).toBe('Ideas for Acme growth');
  });

  it('returns null for empty text', () => {
    expect(parseDraftText('')).toBeNull();
    expect(parseDraftText('   ')).toBeNull();
  });
});

describe('scoreLeadWithAI', () => {
  beforeEach(() => clearProviderApiKeys());
  afterEach(() => vi.unstubAllGlobals());

  it('falls back to local scoring when no provider is configured', async () => {
    const result = await scoreLeadWithAI(sampleLead);
    expect(result.source).toBe('local');
    expect(result.score).toBe(localLeadScore(sampleLead));
    expect(result.band).toBe(scoreBand(result.score));
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });

  it('uses the cloud provider when one answers with JSON', async () => {
    setProviderApiKey('openai', 'sk_test');
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve({
        choices: [{ message: { content: '{"score": 88, "summary": "Excellent fit", "recommendedApproach": "Lead with ROI"}' } }],
      }),
    })));
    const result = await scoreLeadWithAI(sampleLead);
    expect(result.source).toBe('cloud');
    expect(result.providerId).toBe('openai');
    expect(result.score).toBe(88);
    expect(result.band).toBe('hot');
    expect(result.summary).toBe('Excellent fit');
  });

  it('falls back to local when the cloud reply is not usable JSON', async () => {
    setProviderApiKey('openai', 'sk_test');
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ choices: [{ message: { content: 'I cannot score that.' } }] }),
    })));
    const result = await scoreLeadWithAI(sampleLead);
    expect(result.source).toBe('local');
  });
});

describe('draftOutreachWithAI', () => {
  beforeEach(() => clearProviderApiKeys());
  afterEach(() => vi.unstubAllGlobals());

  it('falls back to the local draft when no provider is configured', async () => {
    const draft = await draftOutreachWithAI(sampleLead);
    expect(draft.source).toBe('local');
    expect(draft.subject).toBe(localOutreachDraft(sampleLead).subject);
    expect(draft.body).toContain('Jordan');
  });

  it('uses the cloud draft when a provider answers', async () => {
    setProviderApiKey('groq', 'gsk_test');
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve({
        choices: [{ message: { content: 'Subject: Acme + AI\n\nHi Jordan, saw Acme is scaling...' } }],
      }),
    })));
    const draft = await draftOutreachWithAI(sampleLead);
    expect(draft.source).toBe('cloud');
    expect(draft.providerId).toBe('groq');
    expect(draft.subject).toBe('Acme + AI');
  });
});

describe('localAI helpers', () => {
  it('clamp01 bounds values', () => {
    expect(clamp01(1.4)).toBe(1);
    expect(clamp01(-0.2)).toBe(0);
    expect(clamp01(0.5)).toBe(0.5);
    expect(clamp01(NaN)).toBe(0);
  });

  it('scoreBand maps ranges', () => {
    expect(scoreBand(90)).toBe('hot');
    expect(scoreBand(60)).toBe('warm');
    expect(scoreBand(10)).toBe('cold');
  });

  it('isValidEmail validates format', () => {
    expect(isValidEmail('a@b.com')).toBe(true);
    expect(isValidEmail('not-an-email')).toBe(false);
    expect(isValidEmail('a@b')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });

  it('localLeadScore rewards complete senior leads', () => {
    const senior = localLeadScore(sampleLead);
    const sparse = localLeadScore({ email: '', company: '', role: 'Intern', industry: '', website: '' });
    expect(senior).toBeGreaterThan(sparse);
  });
});
