import { useEffect, useState } from 'react';
import * as Linking from 'expo-linking';
import { useAppStore } from '../store/useAppStore';

export function useDeepLink() {
  const [deepLink, setDeepLink] = useState<string | null>(null);
  const setActiveTab = useAppStore((state) => state.setActiveTab);

  useEffect(() => {
    // Get initial URL if app was opened via deep link
    Linking.getInitialURL().then((url) => {
      if (url) {
        console.log('Initial deep link:', url);
        handleDeepLink(url);
      }
    });

    // Listen for deep links while app is running
    const subscription = Linking.addEventListener('url', (event) => {
      console.log('Deep link received:', event.url);
      handleDeepLink(event.url);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const handleDeepLink = (url: string) => {
    setDeepLink(url);
    
    // Parse deep link and route to appropriate screen
    if (url.includes('leads')) {
      setActiveTab('leads');
    } else if (url.includes('campaigns')) {
      setActiveTab('campaigns');
    } else if (url.includes('analytics')) {
      setActiveTab('analytics');
    } else if (url.includes('audit')) {
      setActiveTab('audit');
    } else if (url.includes('settings')) {
      setActiveTab('settings');
    }
  };

  return { deepLink, clearDeepLink: () => setDeepLink(null) };
}
