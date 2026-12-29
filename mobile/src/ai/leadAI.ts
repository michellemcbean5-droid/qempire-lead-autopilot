// Lead intelligence: AI lead scoring + outreach drafting.
//
// Both features try the multi-provider cloud layer first (aiClient)
// and fall back to the on-device heuristics (localAI) whenever no
// provider is configured or every provider fails. The return type
// always says which source produced the result, so the UI can be
// honest about it.

import { aiChat, aiChatJson } from './aiClient';
import {
  LeadLike,
  clamp01,
  generateApproach,
  localLeadScore,
  localOutreachDraft,
  scoreBand,
} from './localAI';

export interface LeadScoreResult {
  /** 0-100 */
  score: number;
  band: 'hot' | 'warm' | 'cold';
  summary: string;
  recommendedApproach: string;
  source: 'cloud' | 'local';
  providerId?: string;
}

export interface OutreachDraft {
  subject: string;
  body: string;
  source: 'cloud' | 'local';
  providerId?: string;
}

const BRAND_SYSTEM =
  'You are the Q-Empire lead intelligence engine. Brand voice: empowering, intelligent, nurturing, visionary, confident. Reply with JSON only when asked for JSON.';

function leadContext(lead: LeadLike): string {
  return [
    `Name: ${lead.name || 'Unknown'}`,
    `Email: ${lead.email || 'Unknown'}`,
    `Company: ${lead.company || 'Unknown'}`,
    `Role: ${lead.role || 'Unknown'}`,
    `Industry: ${lead.industry || 'Unknown'}`,
    `Website: ${lead.website || 'Unknown'}`,
    `Niche: ${lead.niche || 'Unknown'}`,
  ].join('\n');
}

/** Parse + validate a cloud score payload; returns null if unusable. */
export function parseCloudScore(data: Record<string, unknown>): { score: number; summary: string; approach: string } | null {
  const raw = typeof data.score === 'number' ? data.score : typeof data.score === 'string' ? Number(data.score) : NaN;
  if (Number.isNaN(raw)) return null;
  const score = Math.round(clamp01(raw > 1 ? raw / 100 : raw) * 100);
  return {
    score,
    summary: typeof data.summary === 'string' && data.summary.trim() ? data.summary.trim() : `AI scored this lead ${score}/100.`,
    approach: typeof data.recommendedApproach === 'string' && data.recommendedApproach.trim()
      ? data.recommendedApproach.trim()
      : '',
  };
}

/** Score a lead with the cloud AI layer, falling back to local heuristics. */
export async function scoreLeadWithAI(lead: LeadLike): Promise<LeadScoreResult> {
  const cloud = await aiChatJson([
    { role: 'system', content: BRAND_SYSTEM },
    {
      role: 'user',
      content:
        `Score this sales lead from 0 to 100 for outreach priority.\n${leadContext(lead)}\n\n` +
        'Reply with JSON only: {"score": <0-100>, "summary": "<one sentence>", "recommendedApproach": "<one sentence>"}',
    },
  ], { temperature: 0.3, maxTokens: 300 });

  if (cloud) {
    const parsed = parseCloudScore(cloud.data);
    if (parsed) {
      return {
        score: parsed.score,
        band: scoreBand(parsed.score),
        summary: parsed.summary,
        recommendedApproach: parsed.approach || generateApproach(lead.role || '', lead.industry || ''),
        source: 'cloud',
        providerId: cloud.providerId,
      };
    }
  }

  const score = localLeadScore(lead);
  return {
    score,
    band: scoreBand(score),
    summary: `Local analysis scored this lead ${score}/100 based on contact completeness and decision-maker seniority.`,
    recommendedApproach: generateApproach(lead.role || '', lead.industry || ''),
    source: 'local',
  };
}

/** Draft a personalized outreach email, cloud first, local fallback. */
export async function draftOutreachWithAI(lead: LeadLike): Promise<OutreachDraft> {
  const cloud = await aiChat([
    { role: 'system', content: BRAND_SYSTEM },
    {
      role: 'user',
      content:
        `Write a short, personalized cold outreach email for this lead.\n${leadContext(lead)}\n\n` +
        'Format:\nSubject: <subject line>\n\n<body, 90-130 words, one clear call to action for a 15-minute call>',
    },
  ], { temperature: 0.7, maxTokens: 500 });

  if (cloud) {
    const parsed = parseDraftText(cloud.text);
    if (parsed) return { ...parsed, source: 'cloud', providerId: cloud.providerId };
  }

  return { ...localOutreachDraft(lead), source: 'local' };
}

/** Split a "Subject: ..." formatted draft into subject + body. */
export function parseDraftText(text: string): { subject: string; body: string } | null {
  if (!text || !text.trim()) return null;
  const match = text.match(/^\s*subject\s*:\s*(.+)\n+([\s\S]+)$/i);
  if (match) {
    const subject = match[1].trim();
    const body = match[2].trim();
    if (subject && body) return { subject, body };
  }
  const trimmed = text.trim();
  // No subject line found — use the first line as the subject if short.
  const firstBreak = trimmed.indexOf('\n');
  if (firstBreak > 0 && firstBreak <= 90) {
    return { subject: trimmed.slice(0, firstBreak).trim(), body: trimmed.slice(firstBreak + 1).trim() };
  }
  return null;
}
