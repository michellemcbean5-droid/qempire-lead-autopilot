import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useAppStore } from '../store/useAppStore';
import { useDataStore } from '../store/useDataStore';
import { useAIStore } from '../store/useAIStore';

// Mock AsyncStorage
const mockStorage: Record<string, string> = {};
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: vi.fn((key: string) => Promise.resolve(mockStorage[key] || null)),
    setItem: vi.fn((key: string, value: string) => {
      mockStorage[key] = value;
      return Promise.resolve();
    }),
    removeItem: vi.fn((key: string) => {
      delete mockStorage[key];
      return Promise.resolve();
    }),
  },
}));

describe('useAppStore', () => {
  beforeEach(() => {
    useAppStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      subscription: null,
      activeTab: 'dashboard',
      lastError: null,
      offlineMode: false,
    });
  });

  it('should set user and authenticate', () => {
    const user = {
      id: '1',
      name: 'Test User',
      email: 'test@example.com',
      role: 'user' as const,
      onboardingComplete: true,
      preferredLanguage: 'en',
      darkMode: true,
    };
    useAppStore.getState().setUser(user);
    expect(useAppStore.getState().user).toEqual(user);
    expect(useAppStore.getState().isAuthenticated).toBe(true);
  });

  it('should set subscription', () => {
    useAppStore.getState().setSubscription({ tier: 'pro' });
    expect(useAppStore.getState().subscription?.tier).toBe('pro');
  });

  it('should check feature access for free tier', () => {
    useAppStore.getState().setSubscription({ tier: 'free' });
    expect(useAppStore.getState().canAccessFeature('ai-scraping')).toBe(true);
    expect(useAppStore.getState().canAccessFeature('api-access')).toBe(false);
    expect(useAppStore.getState().canAccessFeature('white-label')).toBe(false);
  });

  it('should check feature access for pro tier', () => {
    useAppStore.getState().setSubscription({ tier: 'pro' });
    expect(useAppStore.getState().canAccessFeature('api-access')).toBe(true);
    expect(useAppStore.getState().canAccessFeature('white-label')).toBe(false);
  });

  it('should check feature access for elite tier', () => {
    useAppStore.getState().setSubscription({ tier: 'elite' });
    expect(useAppStore.getState().canAccessFeature('white-label')).toBe(true);
    expect(useAppStore.getState().canAccessFeature('api-access')).toBe(true);
  });

  it('should return correct lead limits', () => {
    useAppStore.getState().setSubscription({ tier: 'free' });
    expect(useAppStore.getState().getLeadLimit()).toBe(100);

    useAppStore.getState().setSubscription({ tier: 'basic' });
    expect(useAppStore.getState().getLeadLimit()).toBe(500);

    useAppStore.getState().setSubscription({ tier: 'pro' });
    expect(useAppStore.getState().getLeadLimit()).toBe(5000);

    useAppStore.getState().setSubscription({ tier: 'elite' });
    expect(useAppStore.getState().getLeadLimit()).toBe(Infinity);
  });

  it('should logout and clear state', () => {
    useAppStore.getState().setUser({
      id: '1',
      name: 'Test',
      email: 'test@test.com',
      role: 'user',
      onboardingComplete: true,
      preferredLanguage: 'en',
      darkMode: true,
    });
    useAppStore.getState().setSubscription({ tier: 'pro' });
    useAppStore.getState().logout();
    expect(useAppStore.getState().user).toBeNull();
    expect(useAppStore.getState().isAuthenticated).toBe(false);
    expect(useAppStore.getState().subscription).toBeNull();
  });
});

describe('useDataStore', () => {
  beforeEach(() => {
    useDataStore.setState({
      leads: [],
      campaigns: [],
      audits: [],
      stats: null,
      isLoading: false,
      error: null,
      lastSync: null,
    });
  });

  it('should add and update leads', () => {
    const lead = {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      company: 'Acme Inc',
      website: 'https://acme.com',
      role: 'CEO',
      industry: 'SaaS',
      niche: 'AI Automation',
      score: 'hot' as const,
      scoreSummary: 'High value lead',
      pipelineValue: 5000,
      status: 'new' as const,
      source: 'manual',
      notes: '',
      createdAt: new Date().toISOString(),
    };

    useDataStore.getState().addLead(lead);
    expect(useDataStore.getState().leads).toHaveLength(1);
    expect(useDataStore.getState().leads[0].name).toBe('John Doe');

    useDataStore.getState().updateLead(1, { score: 'warm' as const });
    expect(useDataStore.getState().leads[0].score).toBe('warm');
  });

  it('should delete leads', () => {
    const lead = {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      company: 'Acme Inc',
      website: 'https://acme.com',
      role: 'CEO',
      industry: 'SaaS',
      niche: 'AI Automation',
      score: 'hot' as const,
      scoreSummary: 'High value lead',
      pipelineValue: 5000,
      status: 'new' as const,
      source: 'manual',
      notes: '',
      createdAt: new Date().toISOString(),
    };

    useDataStore.getState().addLead(lead);
    useDataStore.getState().deleteLead(1);
    expect(useDataStore.getState().leads).toHaveLength(0);
  });

  it('should add campaigns', () => {
    const campaign = {
      id: 1,
      name: 'Test Campaign',
      status: 'draft' as const,
      niche: 'AI',
      industry: 'SaaS',
      totalLeads: 0,
      emailsSent: 0,
      emailsOpened: 0,
      emailsReplied: 0,
      conversions: 0,
      createdAt: new Date().toISOString(),
    };

    useDataStore.getState().addCampaign(campaign);
    expect(useDataStore.getState().campaigns).toHaveLength(1);
  });

  it('should set and get stats', () => {
    const stats = {
      totalLeads: 10,
      emailsSent: 50,
      openRate: 25,
      pipelineValue: 25000,
      hotLeads: 3,
      warmLeads: 4,
      coldLeads: 3,
      activeCampaigns: 2,
      completedCampaigns: 1,
      totalConversions: 5,
      conversionRate: 50,
    };

    useDataStore.getState().setStats(stats);
    expect(useDataStore.getState().stats).toEqual(stats);
  });
});

describe('useAIStore', () => {
  beforeEach(() => {
    useAIStore.setState({
      insights: [],
      processedLeads: {},
      competitorIntel: [],
      isAnalyzing: false,
      lastAnalysis: null,
    });
  });

  it('should add and mark insights as read', () => {
    const insight = {
      id: 'test-1',
      type: 'lead-prediction' as const,
      title: 'Test Insight',
      description: 'Test description',
      confidence: 0.85,
      actionable: true,
      createdAt: new Date().toISOString(),
      read: false,
    };

    useAIStore.getState().addInsight(insight);
    expect(useAIStore.getState().insights).toHaveLength(1);
    expect(useAIStore.getState().insights[0].read).toBe(false);

    useAIStore.getState().markInsightRead('test-1');
    expect(useAIStore.getState().insights[0].read).toBe(true);
  });

  it('should set processed lead data', () => {
    const processedLead = {
      id: 1,
      aiEnrichment: {
        companySize: 'enterprise',
        techStack: ['React', 'Node.js'],
        fundingStatus: 'series-a',
        decisionMakerConfidence: 0.95,
        recommendedApproach: 'Focus on ROI',
        bestContactTime: 'Tuesday 10 AM',
        painPoints: ['Scaling', 'Hiring'],
      },
      emailScore: 85,
      subjectLineSuggestions: ['Subject 1', 'Subject 2'],
      bodyOptimization: 'Optimize for mobile',
      sentimentAnalysis: {
        tone: 'professional',
        urgency: 0.7,
        interest: 0.8,
      },
    };

    useAIStore.getState().setProcessedLead(1, processedLead);
    expect(useAIStore.getState().processedLeads[1]).toEqual(processedLead);
  });

  it('should generate insights from stats', () => {
    const stats = {
      totalLeads: 10,
      emailsSent: 50,
      openRate: 15,
      pipelineValue: 25000,
      hotLeads: 3,
      warmLeads: 4,
      coldLeads: 3,
      activeCampaigns: 2,
      completedCampaigns: 1,
      totalConversions: 5,
      conversionRate: 50,
    };

    const insights = useAIStore.getState().generateInsights(stats);
    expect(insights.length).toBeGreaterThan(0);
    expect(insights.some((i: { type: string }) => i.type === 'campaign-optimization')).toBe(true);
    expect(insights.some((i: { type: string }) => i.type === 'lead-prediction')).toBe(true);
  });
});
