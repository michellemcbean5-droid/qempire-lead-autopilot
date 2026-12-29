import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { APP_CONFIG, adMobUsesTestIds } from '../config';
import { useAppStore } from '../store/useAppStore';

interface AdBannerProps {
  visible: boolean;
}

export function AdBanner({ visible }: AdBannerProps) {
  const subscription = useAppStore((state) => state.subscription);

  if (!visible || subscription?.tier !== 'free') return null;

  if (__DEV__ && adMobUsesTestIds()) {
    // Loud in development so the test IDs are never shipped by accident:
    // test ads render fine but pay nothing.
    console.warn('[AdBanner] Using Google TEST ad unit IDs — no ad revenue. Replace before release.');
  }

  const unitId = Platform.select({
    ios: APP_CONFIG.adMob.iosBanner,
    android: APP_CONFIG.adMob.androidBanner,
  });

  if (!unitId) return null;

  return (
    <View style={styles.container}>
      <BannerAd
        unitId={unitId}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        onAdLoaded={() => console.log('Banner ad loaded')}
        onAdFailedToLoad={(error) => console.error('Banner ad failed:', error)}
      />
    </View>
  );
}

export function useInterstitialAd() {
  const subscription = useAppStore((state) => state.subscription);
  
  const showAd = async () => {
    if (subscription?.tier !== 'free') return;
    console.log('Interstitial ad would show here');
  };

  return { showAd };
}

export function useRewardedAd() {
  const subscription = useAppStore((state) => state.subscription);
  
  const showAd = async (onRewarded: () => void) => {
    if (subscription?.tier !== 'free') {
      onRewarded();
      return;
    }
    console.log('Rewarded ad would show here');
    onRewarded();
  };

  return { showAd };
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0A0A1A',
    paddingVertical: 4,
  },
});
