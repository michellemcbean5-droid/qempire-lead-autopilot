import { useCallback, useEffect, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useDataStore, DashboardStats } from '../store/useDataStore';
import { useAIStore } from '../store/useAIStore';
import {
  LeadLike,
  calculateEmailScore,
  generateSubjectSuggestions,
  generateBodyOptimization,
  inferBestContactTime,
  inferCompanySize,
  inferPainPoints,
  inferTechStack,
  localSentimentAnalysis,
} from '../ai/localAI';
import { draftOutreachWithAI, scoreLeadWithAI, OutreachDraft } from '../ai/leadAI';

// Re-exported so existing imports (and tests) keep working; the
// implementations now live in src/ai/localAI.ts.
export {
  localSentimentAnalysis,
  calculateEmailScore,
  inferCompanySize,
  inferTechStack,
  inferDecisionMakerConfidence,
  generateApproach,
  inferBestContactTime,
  inferPainPoints,
  generateSubjectSuggestions,
  generateBodyOptimization,
} from '../ai/localAI';

// Free HuggingFace Inference API integration (sentiment)
const HF_API_URL = 'https://api-inference.huggingface.co/models';

export function useAI() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setAnalyzing = useAIStore((state) => state.setAnalyzing);
  const addInsight = useAIStore((state) => state.addInsight);
  const setProcessedLead = useAIStore((state) => state.setProcessedLead);

  // Free sentiment analysis using HuggingFace, local fallback
  const analyzeSentiment = async (text: string): Promise<{ label: string; score: number }> => {
    try {
      const response = await fetch(`${HF_API_URL}/distilbert-base-uncased-finetuned-sst-2-english`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ inputs: text }),
      });

      if (!response.ok) throw new Error('Sentiment analysis failed');
      const result = await response.json();
      return {
        label: result[0]?.[0]?.label || 'neutral',
        score: result[0]?.[0]?.score || 0.5,
      };
    } catch (err) {
      console.error('Sentiment analysis error:', err);
      // Fallback to local analysis
      return localSentimentAnalysis(text);
    }
  };

  // AI-powered lead enrichment.
  // Scoring now runs through the multi-provider layer (scoreLeadWithAI):
  // the first configured cloud provider scores the lead, and the
  // on-device heuristics take over when no key is set or all fail.
  const enrichLead = async (lead: LeadLike & { id: number }) => {
    setIsLoading(true);
    setAnalyzing(true);
    setError(null);

    try {
      const aiScore = await scoreLeadWithAI(lead);

      const enrichment = {
        companySize: inferCompanySize(lead.website || '', lead.company || ''),
        techStack: inferTechStack(lead.industry || ''),
        fundingStatus: 'unknown',
        decisionMakerConfidence: aiScore.score / 100,
        recommendedApproach: aiScore.recommendedApproach,
        bestContactTime: inferBestContactTime(lead.email || ''),
        painPoints: inferPainPoints(lead.industry || '', lead.role || ''),
      };

      const processedLead = {
        id: lead.id,
        aiEnrichment: enrichment,
        emailScore: calculateEmailScore(lead),
        leadScore: aiScore.score,
        leadBand: aiScore.band,
        scoreSummary: aiScore.summary,
        scoreSource: aiScore.source,
        scoreProvider: aiScore.providerId,
        subjectLineSuggestions: generateSubjectSuggestions(lead),
        bodyOptimization: generateBodyOptimization(lead),
        sentimentAnalysis: {
          tone: 'professional',
          urgency: 0.6,
          interest: 0.7,
        },
      };

      setProcessedLead(lead.id, processedLead);

      addInsight({
        id: `enrich-${Date.now()}`,
        type: 'lead-prediction',
        title: `Lead Enriched: ${lead.name}`,
        description: `AI analysis complete (${aiScore.source === 'cloud' ? aiScore.providerId : 'on-device'}). Score: ${aiScore.score}/100 (${aiScore.band}). Recommended approach: ${enrichment.recommendedApproach}`,
        confidence: enrichment.decisionMakerConfidence,
        actionable: true,
        action: 'view-enriched-lead',
        data: { leadId: lead.id },
        createdAt: new Date().toISOString(),
        read: false,
      });

      return processedLead;
    } catch (err) {
      setError('Lead enrichment failed');
      throw err;
    } finally {
      setIsLoading(false);
      setAnalyzing(false);
    }
  };

  // AI outreach drafting: cloud providers first, local draft fallback.
  const draftOutreach = async (lead: LeadLike): Promise<OutreachDraft> => {
    setIsLoading(true);
    setError(null);
    try {
      return await draftOutreachWithAI(lead);
    } catch (err) {
      setError('Outreach drafting failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Generate AI insights from dashboard stats
  const generateDashboardInsights = useCallback((stats: DashboardStats) => {
    const insights = [];

    if (stats.openRate < 20) {
      insights.push({
        id: `insight-${Date.now()}-open`,
        type: 'campaign-optimization' as const,
        title: 'Low Open Rate Alert',
        description: 'Your open rate is below industry average. Try personalizing subject lines with the lead\'s company name or role.',
        confidence: 0.85,
        actionable: true,
        action: 'optimize-subjects',
        createdAt: new Date().toISOString(),
        read: false,
      });
    }

    if (stats.hotLeads > 0) {
      insights.push({
        id: `insight-${Date.now()}-hot`,
        type: 'lead-prediction' as const,
        title: `${stats.hotLeads} Hot Leads Detected`,
        description: 'AI predicts high conversion probability for these leads. Launch a targeted campaign now.',
        confidence: 0.92,
        actionable: true,
        action: 'launch-hot-campaign',
        data: { count: stats.hotLeads },
        createdAt: new Date().toISOString(),
        read: false,
      });
    }

    insights.forEach(addInsight);
    return insights;
  }, [addInsight]);

  return {
    isLoading,
    error,
    analyzeSentiment,
    enrichLead,
    draftOutreach,
    generateDashboardInsights,
    localSentimentAnalysis,
  };
}
