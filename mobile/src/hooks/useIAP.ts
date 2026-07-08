import { useEffect, useState, useCallback } from 'react';
import {
  initConnection,
  endConnection,
  getSubscriptions,
  requestSubscription,
  getAvailablePurchases,
  Purchase,
  Subscription,
  PurchaseError,
  SubscriptionPurchase,
} from 'react-native-iap';
import { APP_CONFIG, SubscriptionInfo, SubscriptionTier } from '../config';
import { useAppStore } from '../store/useAppStore';

const ITEM_SKUS = [APP_CONFIG.iap.basic, APP_CONFIG.iap.pro, APP_CONFIG.iap.elite];

export function useIAP() {
  const [connected, setConnected] = useState(false);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<SubscriptionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const setSubscription = useAppStore((state) => state.setSubscription);

  useEffect(() => {
    let mounted = true;

    const setupIAP = async () => {
      try {
        const result = await initConnection();
        console.log('IAP connection initialized:', result);

        if (!mounted) return;
        setConnected(true);

        // Get available subscriptions
        const subs = await getSubscriptions({ skus: ITEM_SKUS });
        console.log('Available subscriptions:', subs);
        if (mounted) setSubscriptions(subs);

        // Check for existing purchases
        await checkPurchases();
      } catch (err) {
        console.error('IAP setup error:', err);
        if (mounted) setError('Failed to initialize purchases');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    setupIAP();

    return () => {
      mounted = false;
      endConnection();
    };
  }, []);

  const checkPurchases = useCallback(async () => {
    try {
      const purchases = await getAvailablePurchases();
      console.log('Existing purchases:', purchases);
      const active = findActiveSubscription(purchases);
      if (active) {
        setCurrentSubscription(active);
        setSubscription(active);
      }
    } catch (err) {
      console.error('Check purchases error:', err);
    }
  }, [setSubscription]);

  const purchaseSubscription = useCallback(async (sku: string) => {
    try {
      setLoading(true);
      await requestSubscription({ sku });
      await checkPurchases();
    } catch (err) {
      console.error('Purchase error:', err);
      if (err instanceof PurchaseError) {
        setError(err.message);
      } else {
        setError('Purchase failed');
      }
    } finally {
      setLoading(false);
    }
  }, [checkPurchases]);

  const selectFreeTier = useCallback(() => {
    const freeSub: SubscriptionInfo = { tier: 'free' };
    setCurrentSubscription(freeSub);
    setSubscription(freeSub);
  }, [setSubscription]);

  const validatePromoCode = useCallback((code: string): { valid: boolean; tier?: SubscriptionTier; message: string } => {
    // Master access code - stored in env, never committed
    const masterCode = process.env.MASTER_ACCESS_CODE;
    if (masterCode && code === masterCode) {
      const eliteSub: SubscriptionInfo = { tier: 'elite', isMasterAccess: true };
      setCurrentSubscription(eliteSub);
      setSubscription(eliteSub);
      return { valid: true, tier: 'elite', message: 'Master access granted! Elite tier unlocked.' };
    }

    // Promo codes for temporary upgrades
    const promoCodes: Record<string, { tier: SubscriptionTier; duration: number }> = {
      'QEMPIRE50': { tier: 'pro', duration: 30 },
      'GROWTH2024': { tier: 'basic', duration: 14 },
      'ELITEVIP': { tier: 'elite', duration: 7 },
      'STARTUP': { tier: 'pro', duration: 30 },
    };

    const promo = promoCodes[code.toUpperCase()];
    if (promo) {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + promo.duration);
      const sub: SubscriptionInfo = { tier: promo.tier, promoCode: code, expiryDate: expiryDate.toISOString() };
      setCurrentSubscription(sub);
      setSubscription(sub);
      return { valid: true, tier: promo.tier, message: `${promo.tier} tier activated for ${promo.duration} days!` };
    }

    return { valid: false, message: 'Invalid promo code. Try QEMPIRE50 for 50% off Pro!' };
  }, [setSubscription]);

  return {
    connected,
    subscriptions,
    currentSubscription,
    loading,
    error,
    purchaseSubscription,
    selectFreeTier,
    checkPurchases,
    validatePromoCode,
  };
}

function findActiveSubscription(purchases: Purchase[]): SubscriptionInfo | null {
  const subPurchases = purchases.filter(
    (p): p is SubscriptionPurchase =>
      p.productId === APP_CONFIG.iap.basic || p.productId === APP_CONFIG.iap.pro || p.productId === APP_CONFIG.iap.elite
  );

  if (subPurchases.length === 0) return null;

  const latest = subPurchases.sort(
    (a, b) => (b.transactionDate || 0) - (a.transactionDate || 0)
  )[0];

  let tier: SubscriptionTier = 'basic';
  if (latest.productId === APP_CONFIG.iap.elite) tier = 'elite';
  else if (latest.productId === APP_CONFIG.iap.pro) tier = 'pro';

  return {
    tier,
    productId: latest.productId,
    expiryDate: latest.transactionDate
      ? new Date(latest.transactionDate).toISOString()
      : undefined,
  };
}
