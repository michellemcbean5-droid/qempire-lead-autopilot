import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface AIInsight {
  id: string;
  type: 'lead-prediction' | 'campaign-optimization' | 'market-trend' | 'competitor-alert' | 'email-score';
  title: string;
  description: string;
  confidence: number;
  actionable: boolean;
  action?: string;
  data?: Record<string, any>;
  createdAt: string;
  read: boolean;
}

export interface AIProcessedLead {
  id: number;
  aiEnrichment: {
    companySize: string;
    techStack: string[];
    fundingStatus: string;
    linkedInUrl?: string;
    twitterUrl?: string;
    decisionMakerConfidence: number;
    recommendedApproach: string;
    bestContactTime: string;
    painPoints: string[];
  };
  emailScore: number;
  /** Multi-provider lead score (0-100), band, and where it came from. */
  leadScore?: number;
  leadBand?: 'hot' | 'warm' | 'cold';
  scoreSummary?: string;
  scoreSource?: 'cloud' | 'local';
  scoreProvider?: string;
  subjectLineSuggestions: string[];
  bodyOptimization: string;
  sentimentAnalysis: {
    tone: string;
    urgency: number;
    interest: number;
  };
}

export interface CompetitorIntel {
  id: string;
  competitorName: string;
  website: string;
  strengths: string[];
  weaknesses: string[];
  marketShare: number;
  pricing: string;
  lastUpdated: string;
}

interface AIState {
  insights: AIInsight[];
  processedLeads: Record<number, AIProcessedLead>;
  competitorIntel: CompetitorIntel[];
  isAnalyzing: boolean;
  lastAnalysis: string | null;
  
  addInsight: (insight: AIInsight) => void;
  markInsightRead: (id: string) => void;
  clearInsights: () => void;
  setProcessedLead: (leadId: number, data: AIProcessedLead) => void;
  getProcessedLead: (leadId: number) => AIProcessedLead | undefined;
  setCompetitorIntel: (intel: CompetitorIntel[]) => void;
  addCompetitorIntel: (intel: CompetitorIntel) => void;
  setAnalyzing: (analyzing: boolean) => void;
  setLastAnalysis: (date: string) => void;
  generateInsights: (stats: any) => AIInsight[];
}

export const useAIStore = create<AIState>()(
  persist(
    (set, get) => ({
      insights: [],
      processedLeads: {},
      competitorIntel: [],
      isAnalyzing: false,
      lastAnalysis: null,

      addInsight: (insight) =>
        set((state) => ({
          insights: [insight, ...state.insights].slice(0, 100),
        })),

      markInsightRead: (id) =>
        set((state) => ({
          insights: state.insights.map((i) =>
            i.id === id ? { ...i, read: true } : i
          ),
        })),

      clearInsights: () => set({ insights: [] }),

      setProcessedLead: (leadId, data) =>
        set((state) => ({
          processedLeads: { ...state.processedLeads, [leadId]: data },
        })),

      getProcessedLead: (leadId) => get().processedLeads[leadId],

      setCompetitorIntel: (intel) => set({ competitorIntel: intel }),
      addCompetitorIntel: (intel) =>
        set((state) => ({
          competitorIntel: [intel, ...state.competitorIntel],
        })),

      setAnalyzing: (analyzing) => set({ isAnalyzing: analyzing }),
      setLastAnalysis: (date) => set({ lastAnalysis: date }),

      generateInsights: (stats) => {
        const insights: AIInsight[] = [];
        
        if (stats.openRate < 20) {
          insights.push({
            id: `insight-${Date.now()}-1`,
            type: 'campaign-optimization',
            title: 'Low Open Rate Detected',
            description: 'Your open rate is below industry average (20%). Try A/B testing subject lines with personalization tokens.',
            confidence: 0.85,
            actionable: true,
            action: 'optimize-subject-lines',
            createdAt: new Date().toISOString(),
            read: false,
          });
        }

        if (stats.hotLeads > 0) {
          insights.push({
            id: `insight-${Date.now()}-2`,
            type: 'lead-prediction',
            title: `${stats.hotLeads} Hot Leads Ready for Outreach`,
            description: 'AI analysis suggests these leads have high conversion probability. Prioritize them in your next campaign.',
            confidence: 0.92,
            actionable: true,
            action: 'launch-hot-lead-campaign',
            data: { hotLeadCount: stats.hotLeads },
            createdAt: new Date().toISOString(),
            read: false,
          });
        }

        if (stats.totalLeads > 50 && stats.conversionRate < 2) {
          insights.push({
            id: `insight-${Date.now()}-3`,
            type: 'campaign-optimization',
            title: 'Conversion Rate Below Benchmark',
            description: 'With your lead volume, conversion rate should be 3-5%. Consider adding a nurture sequence before sales outreach.',
            confidence: 0.78,
            actionable: true,
            action: 'add-nurture-sequence',
            createdAt: new Date().toISOString(),
            read: false,
          });
        }

        set((state) => ({
          insights: [...insights, ...state.insights].slice(0, 100),
          lastAnalysis: new Date().toISOString(),
        }));

        return insights;
      },
    }),
    {
      name: 'qempire-ai-cache',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        insights: state.insights,
        processedLeads: state.processedLeads,
        competitorIntel: state.competitorIntel,
        lastAnalysis: state.lastAnalysis,
      }),
    }
  )
);
