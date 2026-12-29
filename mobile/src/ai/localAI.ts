// Local (on-device) AI heuristics.
//
// These pure functions are the always-available fallback for every AI
// feature in the app: when no cloud provider is configured (or every
// configured provider fails), lead scoring, enrichment and outreach
// drafting are served from here. They were previously buried unexported
// inside hooks/useAI.ts, which made them impossible to unit test.

export interface SentimentResult {
  label: string;
  score: number;
}

/** Clamp a probability-like value into [0, 1]. */
export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/** Keyword-based sentiment analysis (offline fallback). */
export function localSentimentAnalysis(text: string): SentimentResult {
  const positiveWords = ['great', 'excellent', 'amazing', 'love', 'best', 'interested', 'ready', 'excited', 'perfect', 'ideal'];
  const negativeWords = ['bad', 'terrible', 'hate', 'worst', 'not interested', 'no', 'stop', 'unsubscribe', 'remove'];

  const lowerText = (text || '').toLowerCase();
  let positive = 0;
  let negative = 0;

  positiveWords.forEach((w) => { if (lowerText.includes(w)) positive++; });
  negativeWords.forEach((w) => { if (lowerText.includes(w)) negative++; });

  // Scores are clamped: previously 0.6 + hits * 0.1 could exceed 1.0.
  if (positive > negative) return { label: 'POSITIVE', score: clamp01(0.6 + positive * 0.1) };
  if (negative > positive) return { label: 'NEGATIVE', score: clamp01(0.6 + negative * 0.1) };
  return { label: 'NEUTRAL', score: 0.5 };
}

export function inferCompanySize(website: string, company: string): string {
  if (!website) return 'unknown';
  const domain = website.replace(/^https?:\/\//, '').split('/')[0];
  if (domain.includes('enterprise') || domain.includes('corp')) return 'enterprise';
  if (domain.includes('inc') || domain.includes('llc')) return 'medium';
  return 'small';
}

export function inferTechStack(industry: string): string[] {
  const stacks: Record<string, string[]> = {
    saas: ['React', 'Node.js', 'AWS', 'Stripe'],
    ecommerce: ['Shopify', 'WooCommerce', 'Magento', 'PayPal'],
    healthcare: ['HIPAA', 'HL7', 'Epic', 'Salesforce'],
    finance: ['Bloomberg', 'Python', 'SQL', 'Tableau'],
    marketing: ['HubSpot', 'Mailchimp', 'Google Analytics', 'Zapier'],
  };
  return stacks[industry?.toLowerCase()] || ['Unknown'];
}

/** Split a job title into lowercase word tokens for keyword matching. */
function roleTokens(role: string): string[] {
  return (role || '').toLowerCase().split(/[^a-z]+/).filter(Boolean);
}

export function inferDecisionMakerConfidence(role: string): number {
  const highConfidence = ['ceo', 'cto', 'cfo', 'vp', 'director', 'founder', 'owner', 'president'];
  const mediumConfidence = ['manager', 'head', 'lead', 'senior'];

  // Token matching, not substring: previously "Director" matched the
  // 'cto' keyword hidden inside it (dire-CTO-r).
  const tokens = roleTokens(role);
  if (highConfidence.some((r) => tokens.includes(r))) return 0.95;
  if (mediumConfidence.some((r) => tokens.includes(r))) return 0.75;
  return 0.45;
}

export function generateApproach(role: string, industry: string): string {
  const tokens = roleTokens(role);
  if (tokens.includes('ceo') || tokens.includes('founder')) {
    return 'Focus on ROI and business growth metrics';
  }
  if (tokens.includes('cto') || tokens.includes('tech') || tokens.includes('technical') || tokens.includes('engineer')) {
    return 'Emphasize technical capabilities and integration ease';
  }
  if (industry?.toLowerCase().includes('healthcare')) {
    return 'Highlight compliance and security features';
  }
  return 'Personalized value proposition based on industry benchmarks';
}

export function inferBestContactTime(email: string): string {
  const domain = email?.split('@')[1] || '';
  if (domain.includes('gmail') || domain.includes('yahoo') || domain.includes('hotmail')) {
    return 'Tuesday-Thursday, 9-11 AM';
  }
  return 'Tuesday-Thursday, 10 AM - 2 PM';
}

export function inferPainPoints(industry: string, role: string): string[] {
  const points: string[] = [];
  if (industry?.toLowerCase().includes('saas')) points.push('Customer acquisition cost too high', 'Churn rate concerns');
  if (industry?.toLowerCase().includes('ecommerce')) points.push('Cart abandonment', 'Inventory management');
  if (role?.toLowerCase().includes('sales')) points.push('Lead qualification time', 'CRM data quality');
  if (role?.toLowerCase().includes('marketing')) points.push('Attribution tracking', 'Personalization at scale');
  if (points.length === 0) points.push('Manual processes', 'Scaling challenges');
  return points;
}

export interface LeadLike {
  name?: string;
  email?: string;
  company?: string;
  role?: string;
  industry?: string;
  website?: string;
  niche?: string;
}

export function calculateEmailScore(lead: LeadLike): number {
  let score = 50;
  if (lead.email?.includes('@')) score += 20;
  if (lead.company) score += 15;
  if (lead.role) score += 10;
  if (lead.website) score += 5;
  return Math.min(score, 100);
}

export function generateSubjectSuggestions(lead: LeadLike): string[] {
  return [
    `${lead.company} + AI Automation = 3x Growth`,
    `Quick question about ${lead.company}'s outreach`,
    `How ${lead.industry} leaders are scaling with AI`,
    `Ideas for ${lead.company}'s ${lead.role?.toLowerCase().includes('sales') ? 'sales pipeline' : 'growth strategy'}`,
  ];
}

export function generateBodyOptimization(lead: LeadLike): string {
  return `Personalized opening mentioning ${lead.company}'s recent achievements. Reference ${lead.industry} trends. Include specific ROI metrics. Clear CTA for a 15-min call.`;
}

/** Map a 0-100 numeric score onto the app's hot/warm/cold bands. */
export function scoreBand(score0to100: number): 'hot' | 'warm' | 'cold' {
  if (score0to100 >= 75) return 'hot';
  if (score0to100 >= 50) return 'warm';
  return 'cold';
}

/** Local lead score (0-100) built from the enrichment heuristics. */
export function localLeadScore(lead: LeadLike): number {
  const emailPart = calculateEmailScore(lead); // 50..100
  const dmPart = inferDecisionMakerConfidence(lead.role || '') * 100; // 45..95
  return Math.round(clamp01((emailPart * 0.6 + dmPart * 0.4) / 100) * 100);
}

/** Local outreach draft used when no cloud provider answers. */
export function localOutreachDraft(lead: LeadLike): { subject: string; body: string } {
  const subjects = generateSubjectSuggestions(lead);
  const firstName = (lead.name || 'there').split(' ')[0];
  const pain = inferPainPoints(lead.industry || '', lead.role || '')[0];
  const body =
    `Hi ${firstName},\n\n` +
    `I work with ${lead.industry || 'growth-stage'} teams tackling ${pain.toLowerCase()}. ` +
    `${generateApproach(lead.role || '', lead.industry || '')} — that is exactly where Q-Empire's AI lead autopilot helps: it finds, scores and follows up with your best prospects automatically.\n\n` +
    `Worth a 15-minute look this week?\n\n— Q-Empire Automation`;
  return { subject: subjects[0], body };
}

/** Basic email format validation for the manual lead form. */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((email || '').trim());
}
