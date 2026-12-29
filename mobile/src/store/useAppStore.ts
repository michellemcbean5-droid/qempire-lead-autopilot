import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';

export type SubscriptionTier = 'free' | 'basic' | 'pro' | 'elite';

export interface SubscriptionInfo {
  tier: SubscriptionTier;
  productId?: string;
  expiryDate?: string;
  promoCode?: string;
  referralCode?: string;
  isMasterAccess?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'user' | 'admin';
  onboardingComplete: boolean;
  preferredLanguage: string;
  darkMode: boolean;
}

export interface AppState {
  // Auth
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Subscription
  subscription: SubscriptionInfo | null;
  
  // UI
  activeTab: string;
  lastError: string | null;
  offlineMode: boolean;
  
  // Actions
  setUser: (user: UserProfile | null) => void;
  setSubscription: (sub: SubscriptionInfo | null) => void;
  setActiveTab: (tab: string) => void;
  setLastError: (error: string | null) => void;
  setOfflineMode: (offline: boolean) => void;
  setLoading: (loading: boolean) => void;
  completeOnboarding: () => void;
  toggleDarkMode: () => void;
  setLanguage: (lang: string) => void;
  logout: () => void;
  
  // Feature gating
  canAccessFeature: (feature: string) => boolean;
  getLeadLimit: () => number;
  getCampaignLimit: () => number;
  getTeamLimit: () => number;
}

const FEATURE_TIERS: Record<string, SubscriptionTier[]> = {
  'ai-scraping': ['free', 'basic', 'pro', 'elite'],
  'lead-scoring': ['free', 'basic', 'pro', 'elite'],
  'basic-campaigns': ['free', 'basic', 'pro', 'elite'],
  'advanced-campaigns': ['basic', 'pro', 'elite'],
  'autopilot': ['basic', 'pro', 'elite'],
  'website-audit': ['basic', 'pro', 'elite'],
  'analytics': ['free', 'basic', 'pro', 'elite'],
  'advanced-analytics': ['pro', 'elite'],
  'api-access': ['pro', 'elite'],
  'white-label': ['elite'],
  'custom-integrations': ['pro', 'elite'],
  'team-collaboration': ['basic', 'pro', 'elite'],
  'unlimited-leads': ['pro', 'elite'],
  'priority-support': ['basic', 'pro', 'elite'],
  'dedicated-manager': ['elite'],
  'referral-program': ['basic', 'pro', 'elite'],
  'data-export': ['pro', 'elite'],
  'bulk-actions': ['basic', 'pro', 'elite'],
  'ai-email-optimization': ['pro', 'elite'],
  'competitor-tracking': ['pro', 'elite'],
  'crm-sync': ['pro', 'elite'],
};

const TIER_LIMITS = {
  free: { leads: 100, campaigns: 3, team: 1 },
  basic: { leads: 500, campaigns: 10, team: 5 },
  pro: { leads: 5000, campaigns: 50, team: 20 },
  elite: { leads: Infinity, campaigns: Infinity, team: Infinity },
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      subscription: null,
      activeTab: 'dashboard',
      lastError: null,
      offlineMode: false,

      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setSubscription: (sub) => set({ subscription: sub }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      setLastError: (error) => set({ lastError: error }),
      setOfflineMode: (offline) => set({ offlineMode: offline }),
      setLoading: (loading) => set({ isLoading: loading }),

      completeOnboarding: () =>
        set((state) => ({
          user: state.user ? { ...state.user, onboardingComplete: true } : null,
        })),

      toggleDarkMode: () =>
        set((state) => ({
          user: state.user ? { ...state.user, darkMode: !state.user.darkMode } : null,
        })),

      setLanguage: (lang) =>
        set((state) => ({
          user: state.user ? { ...state.user, preferredLanguage: lang } : null,
        })),

      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
          subscription: null,
        }),

      canAccessFeature: (feature: string) => {
        const tier = get().subscription?.tier || 'free';
        const allowed = FEATURE_TIERS[feature] || ['elite'];
        return allowed.includes(tier);
      },

      getLeadLimit: () => {
        const tier = get().subscription?.tier || 'free';
        return TIER_LIMITS[tier].leads;
      },

      getCampaignLimit: () => {
        const tier = get().subscription?.tier || 'free';
        return TIER_LIMITS[tier].campaigns;
      },

      getTeamLimit: () => {
        const tier = get().subscription?.tier || 'free';
        return TIER_LIMITS[tier].team;
      },
    }),
    {
      name: 'qempire-app-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        subscription: state.subscription,
        activeTab: state.activeTab,
      }),
    }
  )
);
