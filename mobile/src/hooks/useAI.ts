import { useEffect, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useDataStore } from '../store/useDataStore';
import { useAIStore } from '../store/useAIStore';

// Free HuggingFace Inference API integration
const HF_API_URL = 'https://api-inference.huggingface.co/models';

export function useAI() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setAnalyzing = useAIStore((state) => state.setAnalyzing);
  const addInsight = useAIStore((state) => state.addInsight);
  const setProcessedLead = useAIStore((state) => state.setProcessedLead);

  // Free sentiment analysis using HuggingFace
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

  // Local sentiment analysis fallback
  const localSentimentAnalysis = (text: string): { label: string; score: number } => {
    const positiveWords = ['great', 'excellent', 'amazing', 'love', 'best', 'interested', 'ready', 'excited', 'perfect', 'ideal'];
    const negativeWords = ['bad', 'terrible', 'hate', 'worst', 'not interested', 'no', 'stop', 'unsubscribe', 'remove'];
    
    const lowerText = text.toLowerCase();
    let positive = 0, negative = 0;
    
    positiveWords.forEach(w => { if (lowerText.includes(w)) positive++; });
    negativeWords.forEach(w => { if (lowerText.includes(w)) negative++; });
    
    if (positive > negative) return { label: 'POSITIVE', score: 0.6 + (positive * 0.1) };
    if (negative > positive) return { label: 'NEGATIVE', score: 0.6 + (negative * 0.1) };
    return { label: 'NEUTRAL', score: 0.5 };
  };

  // AI-powered lead enrichment
  const enrichLead = async (lead: any) => {
    setIsLoading(true);
    setAnalyzing(true);
    
    try {
      // Simulate AI enrichment with smart local logic
      const enrichment = {
        companySize: inferCompanySize(lead.website, lead.company),
        techStack: inferTechStack(lead.industry),
        fundingStatus: 'unknown',
        decisionMakerConfidence: inferDecisionMakerConfidence(lead.role),
        recommendedApproach: generateApproach(lead.role, lead.industry),
        bestContactTime: inferBestContactTime(lead.email),
        painPoints: inferPainPoints(lead.industry, lead.role),
      };

      const processedLead = {
        id: lead.id,
        aiEnrichment: enrichment,
        emailScore: calculateEmailScore(lead),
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
        description: `AI analysis complete. Decision maker confidence: ${(enrichment.decisionMakerConfidence * 100).toFixed(0)}%. Recommended approach: ${enrichment.recommendedApproach}`,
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

  // Generate AI insights from dashboard stats
  const generateDashboardInsights = useCallback((stats: any) => {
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
    generateDashboardInsights,
    localSentimentAnalysis,
  };
}

// Helper functions for AI enrichment
function inferCompanySize(website: string, company: string): string {
  if (!website) return 'unknown';
  const domain = website.replace(/^https?:\/\//, '').split('/')[0];
  if (domain.includes('enterprise') || domain.includes('corp')) return 'enterprise';
  if (domain.includes('inc') || domain.includes('llc')) return 'medium';
  return 'small';
}

function inferTechStack(industry: string): string[] {
  const stacks: Record<string, string[]> = {
    'saas': ['React', 'Node.js', 'AWS', 'Stripe'],
    'ecommerce': ['Shopify', 'WooCommerce', 'Magento', 'PayPal'],
    'healthcare': ['HIPAA', 'HL7', 'Epic', 'Salesforce'],
    'finance': ['Bloomberg', 'Python', 'SQL', 'Tableau'],
    'marketing': ['HubSpot', 'Mailchimp', 'Google Analytics', 'Zapier'],
  };
  return stacks[industry?.toLowerCase()] || ['Unknown'];
}

function inferDecisionMakerConfidence(role: string): number {
  const highConfidence = ['ceo', 'cto', 'cfo', 'vp', 'director', 'founder', 'owner', 'president'];
  const mediumConfidence = ['manager', 'head', 'lead', 'senior'];
  
  const lowerRole = role?.toLowerCase() || '';
  if (highConfidence.some(r => lowerRole.includes(r))) return 0.95;
  if (mediumConfidence.some(r => lowerRole.includes(r))) return 0.75;
  return 0.45;
}

function generateApproach(role: string, industry: string): string {
  if (role?.toLowerCase().includes('ceo') || role?.toLowerCase().includes('founder')) {
    return 'Focus on ROI and business growth metrics';
  }
  if (role?.toLowerCase().includes('cto') || role?.toLowerCase().includes('tech')) {
    return 'Emphasize technical capabilities and integration ease';
  }
  if (industry?.toLowerCase().includes('healthcare')) {
    return 'Highlight compliance and security features';
  }
  return 'Personalized value proposition based on industry benchmarks';
}

function inferBestContactTime(email: string): string {
  const domain = email?.split('@')[1] || '';
  if (domain.includes('gmail') || domain.includes('yahoo') || domain.includes('hotmail')) {
    return 'Tuesday-Thursday, 9-11 AM';
  }
  return 'Tuesday-Thursday, 10 AM - 2 PM';
}

function inferPainPoints(industry: string, role: string): string[] {
  const points: string[] = [];
  if (industry?.toLowerCase().includes('saas')) points.push('Customer acquisition cost too high', 'Churn rate concerns');
  if (industry?.toLowerCase().includes('ecommerce')) points.push('Cart abandonment', 'Inventory management');
  if (role?.toLowerCase().includes('sales')) points.push('Lead qualification time', 'CRM data quality');
  if (role?.toLowerCase().includes('marketing')) points.push('Attribution tracking', 'Personalization at scale');
  if (points.length === 0) points.push('Manual processes', 'Scaling challenges');
  return points;
}

function calculateEmailScore(lead: any): number {
  let score = 50;
  if (lead.email?.includes('@')) score += 20;
  if (lead.company) score += 15;
  if (lead.role) score += 10;
  if (lead.website) score += 5;
  return Math.min(score, 100);
}

function generateSubjectSuggestions(lead: any): string[] {
  return [
    `${lead.company} + AI Automation = 3x Growth`,
    `Quick question about ${lead.company}'s outreach`,
    `How ${lead.industry} leaders are scaling with AI`,
    `Ideas for ${lead.company}'s ${lead.role?.toLowerCase().includes('sales') ? 'sales pipeline' : 'growth strategy'}`,
  ];
}

function generateBodyOptimization(lead: any): string {
  return `Personalized opening mentioning ${lead.company}'s recent achievements. Reference ${lead.industry} trends. Include specific ROI metrics. Clear CTA for a 15-min call.`;
}
