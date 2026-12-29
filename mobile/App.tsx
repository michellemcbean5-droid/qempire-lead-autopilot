import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Platform, SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from './src/store/useAppStore';
import { useNotifications } from './src/hooks/useNotifications';
import { useDeepLink } from './src/hooks/useDeepLink';
import { useOfflineSync } from './src/hooks/useOfflineSync';
import { SplashScreen } from './src/screens/SplashScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { SubscriptionScreen } from './src/screens/SubscriptionScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { LeadsScreen } from './src/screens/LeadsScreen';
import { CampaignsScreen } from './src/screens/CampaignsScreen';
import { AnalyticsScreen } from './src/screens/AnalyticsScreen';
import { AuditScreen } from './src/screens/AuditScreen';
import { AIScreen } from './src/screens/AIScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { WebAppScreen } from './src/screens/WebAppScreen';
import { AdBanner } from './src/components/AdBanner';
import { useIAP } from './src/hooks/useIAP';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

type AppPhase = 'splash' | 'onboarding' | 'subscription' | 'main';

function MainTabs({ deepLinkPath, onClearDeepLink }: { deepLinkPath?: string | null; onClearDeepLink: () => void }) {
  const subscription = useAppStore((state) => state.subscription);
  const isFreeTier = subscription?.tier === 'free';

  return (
    <View style={styles.container}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#0A0A1A',
            borderTopColor: 'rgba(255,255,255,0.1)',
            borderTopWidth: 1,
            paddingBottom: Platform.OS === 'ios' ? 20 : 8,
            paddingTop: 8,
            height: Platform.OS === 'ios' ? 80 : 60,
          },
          tabBarActiveTintColor: '#7C3AED',
          tabBarInactiveTintColor: '#6B7280',
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: any;
            switch (route.name) {
              case 'Dashboard': iconName = focused ? 'grid' : 'grid-outline'; break;
              case 'Leads': iconName = focused ? 'people' : 'people-outline'; break;
              case 'Campaigns': iconName = focused ? 'mail' : 'mail-outline'; break;
              case 'Analytics': iconName = focused ? 'bar-chart' : 'bar-chart-outline'; break;
              case 'AI': iconName = focused ? 'sparkles' : 'sparkles-outline'; break;
              case 'Audit': iconName = focused ? 'globe' : 'globe-outline'; break;
              case 'Settings': iconName = focused ? 'settings' : 'settings-outline'; break;
              case 'WebApp': iconName = focused ? 'browsers' : 'browsers-outline'; break;
              default: iconName = 'help-circle';
            }
            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="Leads" component={LeadsScreen} />
        <Tab.Screen name="Campaigns" component={CampaignsScreen} />
        <Tab.Screen name="Analytics" component={AnalyticsScreen} />
        <Tab.Screen name="AI" component={AIScreen} />
        <Tab.Screen name="Audit" component={AuditScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
        <Tab.Screen name="WebApp" options={{ tabBarButton: () => null }}>
          {() => <WebAppScreen deepLinkPath={deepLinkPath} onClearDeepLink={onClearDeepLink} />}
        </Tab.Screen>
      </Tab.Navigator>
      <AdBanner visible={isFreeTier} />
    </View>
  );
}

export default function App() {
  const [phase, setPhase] = useState<AppPhase>('splash');
  const user = useAppStore((state) => state.user);
  const subscription = useAppStore((state) => state.subscription);
  const isAuthenticated = useAppStore((state) => state.isAuthenticated);
  const setLoading = useAppStore((state) => state.setLoading);
  const { expoPushToken } = useNotifications();
  const { deepLink, clearDeepLink } = useDeepLink();
  const { isOnline } = useOfflineSync();
  const iap = useIAP();

  useEffect(() => {
    // Initialize app state
    setLoading(true);
    
    // Check if user has completed onboarding
    const timer = setTimeout(() => {
      if (!user || !isAuthenticated) {
        setPhase('onboarding');
      } else if (!subscription) {
        setPhase('subscription');
      } else {
        setPhase('main');
      }
      setLoading(false);
    }, 3500); // Wait for splash animation

    return () => clearTimeout(timer);
  }, [user, isAuthenticated, subscription, setLoading]);

  useEffect(() => {
    if (expoPushToken) {
      console.log('Push token available:', expoPushToken);
    }
  }, [expoPushToken]);

  const handleSplashComplete = () => {
    if (!user || !isAuthenticated) {
      setPhase('onboarding');
    } else if (!subscription) {
      setPhase('subscription');
    } else {
      setPhase('main');
    }
  };

  const handleOnboardingComplete = () => {
    setPhase('subscription');
  };

  const handleSelectFree = () => {
    useAppStore.getState().setSubscription({ tier: 'free' });
    setPhase('main');
  };

  const handlePurchase = async (sku: string) => {
    await iap.purchaseSubscription(sku);
    if (iap.currentSubscription) {
      useAppStore.getState().setSubscription(iap.currentSubscription);
      setPhase('main');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      {phase === 'splash' && (
        <SplashScreen onComplete={handleSplashComplete} />
      )}
      
      {phase === 'onboarding' && (
        <OnboardingScreen onComplete={handleOnboardingComplete} />
      )}
      
      {phase === 'subscription' && (
        <SubscriptionScreen
          onSelectFree={handleSelectFree}
          onPurchase={handlePurchase}
        />
      )}
      
      {phase === 'main' && (
        <NavigationContainer>
          <MainTabs deepLinkPath={deepLink} onClearDeepLink={clearDeepLink} />
        </NavigationContainer>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A1A',
  },
});
