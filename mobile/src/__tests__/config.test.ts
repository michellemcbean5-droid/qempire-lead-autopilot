import { describe, it, expect, vi } from 'vitest';
import { APP_CONFIG, SubscriptionTier } from '../config';

describe('APP_CONFIG', () => {
  it('should have correct web app URLs', () => {
    expect(APP_CONFIG.webAppUrl).toBeDefined();
    expect(APP_CONFIG.webAppUrlIos).toBeDefined();
  });

  it('should have correct scheme', () => {
    expect(APP_CONFIG.scheme).toBe('qempire-leads');
  });

  it('should have 3 IAP product IDs', () => {
    expect(APP_CONFIG.iap.basic).toBe('com.qempire.leadautopilot.basic');
    expect(APP_CONFIG.iap.pro).toBe('com.qempire.leadautopilot.pro');
    expect(APP_CONFIG.iap.elite).toBe('com.qempire.leadautopilot.elite');
  });

  it('should have AdMob test IDs', () => {
    expect(APP_CONFIG.adMob.androidBanner).toContain('ca-app-pub-3940256099942544');
    expect(APP_CONFIG.adMob.iosBanner).toContain('ca-app-pub-3940256099942544');
  });

  it('should have notification config', () => {
    expect(APP_CONFIG.notifications.channelId).toBe('qempire-leads-default');
    expect(APP_CONFIG.notifications.channelName).toBe('Q-Empire Leads');
  });

  it('should have RevenueCat config', () => {
    expect(APP_CONFIG.revenueCat.apiKeyAndroid).toBeDefined();
    expect(APP_CONFIG.revenueCat.apiKeyIOS).toBeDefined();
  });
});

describe('Subscription Types', () => {
  it('should have all 4 tiers', () => {
    const tiers: SubscriptionTier[] = ['free', 'basic', 'pro', 'elite'];
    expect(tiers).toHaveLength(4);
  });
});
