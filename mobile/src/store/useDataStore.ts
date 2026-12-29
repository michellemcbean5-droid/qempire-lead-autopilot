import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface Lead {
  id: number;
  name: string;
  email: string;
  company: string;
  website: string;
  role: string;
  industry: string;
  niche: string;
  score: 'hot' | 'warm' | 'cold';
  scoreSummary: string;
  pipelineValue: number;
  status: 'new' | 'contacted' | 'replied' | 'converted' | 'lost';
  notes: string;
  source: string;
  createdAt: string;
}

export interface Campaign {
  id: number;
  name: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  niche: string;
  industry: string;
  totalLeads: number;
  emailsSent: number;
  emailsOpened: number;
  emailsReplied: number;
  conversions: number;
  createdAt: string;
}

export interface CampaignStep {
  id: number;
  campaignId: number;
  stepNumber: number;
  subject: string;
  bodyTemplate: string;
  delayHours: number;
}

export interface EmailLog {
  id: number;
  campaignId: number;
  leadId: number;
  stepNumber: number;
  subject: string;
  body: string;
  status: 'queued' | 'sent' | 'opened' | 'replied' | 'bounced' | 'failed';
  sentAt: string;
  openedAt: string;
  repliedAt: string;
}

export interface WebsiteAudit {
  id: number;
  targetUrl: string;
  competitors: string[];
  auditResult: string;
  strategicPlan: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
}

export interface DashboardStats {
  totalLeads: number;
  emailsSent: number;
  /** Total opened emails across campaigns (used by the Analytics funnel). */
  emailsOpened?: number;
  openRate: number;
  pipelineValue: number;
  hotLeads: number;
  warmLeads: number;
  coldLeads: number;
  activeCampaigns: number;
  completedCampaigns: number;
  totalConversions: number;
  conversionRate: number;
}

export interface CachedData {
  leads: Lead[];
  campaigns: Campaign[];
  audits: WebsiteAudit[];
  stats: DashboardStats | null;
  lastSync: string;
}

interface DataState {
  leads: Lead[];
  campaigns: Campaign[];
  audits: WebsiteAudit[];
  stats: DashboardStats | null;
  isLoading: boolean;
  error: string | null;
  lastSync: string | null;
  
  setLeads: (leads: Lead[]) => void;
  setCampaigns: (campaigns: Campaign[]) => void;
  setAudits: (audits: WebsiteAudit[]) => void;
  setStats: (stats: DashboardStats) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setLastSync: (sync: string) => void;
  
  addLead: (lead: Lead) => void;
  updateLead: (id: number, data: Partial<Lead>) => void;
  deleteLead: (id: number) => void;
  addCampaign: (campaign: Campaign) => void;
  updateCampaign: (id: number, data: Partial<Campaign>) => void;
  addAudit: (audit: WebsiteAudit) => void;
  updateAudit: (id: number, data: Partial<WebsiteAudit>) => void;
  
  getCachedData: () => CachedData;
  restoreFromCache: (data: CachedData) => void;
  clearAll: () => void;
}

export const useDataStore = create<DataState>()(
  persist(
    (set, get) => ({
      leads: [],
      campaigns: [],
      audits: [],
      stats: null,
      isLoading: false,
      error: null,
      lastSync: null,

      setLeads: (leads) => set({ leads }),
      setCampaigns: (campaigns) => set({ campaigns }),
      setAudits: (audits) => set({ audits }),
      setStats: (stats) => set({ stats }),
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      setLastSync: (sync) => set({ lastSync: sync }),

      addLead: (lead) => set((state) => ({ leads: [lead, ...state.leads] })),
      updateLead: (id, data) =>
        set((state) => ({
          leads: state.leads.map((l) => (l.id === id ? { ...l, ...data } : l)),
        })),
      deleteLead: (id) =>
        set((state) => ({
          leads: state.leads.filter((l) => l.id !== id),
        })),

      addCampaign: (campaign) => set((state) => ({ campaigns: [campaign, ...state.campaigns] })),
      updateCampaign: (id, data) =>
        set((state) => ({
          campaigns: state.campaigns.map((c) => (c.id === id ? { ...c, ...data } : c)),
        })),

      addAudit: (audit) => set((state) => ({ audits: [audit, ...state.audits] })),
      updateAudit: (id, data) =>
        set((state) => ({
          audits: state.audits.map((a) => (a.id === id ? { ...a, ...data } : a)),
        })),

      getCachedData: () => ({
        leads: get().leads,
        campaigns: get().campaigns,
        audits: get().audits,
        stats: get().stats,
        lastSync: get().lastSync || new Date().toISOString(),
      }),

      restoreFromCache: (data) =>
        set({
          leads: data.leads || [],
          campaigns: data.campaigns || [],
          audits: data.audits || [],
          stats: data.stats,
          lastSync: data.lastSync,
        }),

      clearAll: () =>
        set({
          leads: [],
          campaigns: [],
          audits: [],
          stats: null,
          lastSync: null,
        }),
    }),
    {
      name: 'qempire-data-cache',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        leads: state.leads,
        campaigns: state.campaigns,
        audits: state.audits,
        stats: state.stats,
        lastSync: state.lastSync,
      }),
    }
  )
);
