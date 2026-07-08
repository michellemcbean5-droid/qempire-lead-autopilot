import { useEffect, useState, useCallback } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useAppStore } from '../store/useAppStore';
import { useDataStore } from '../store/useDataStore';

export function useOfflineSync() {
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const setOfflineMode = useAppStore((state) => state.setOfflineMode);
  const { lastSync, setLastSync } = useDataStore();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const online = state.isConnected ?? true;
      setIsOnline(online);
      setOfflineMode(!online);
    });

    return () => unsubscribe();
  }, [setOfflineMode]);

  const syncData = useCallback(async () => {
    if (!isOnline || isSyncing) return;

    setIsSyncing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      setLastSync(new Date().toISOString());
    } catch (error) {
      console.error('Sync error:', error);
    } finally {
      setIsSyncing(false);
    }
  }, [isOnline, isSyncing, setLastSync]);

  const queueAction = useCallback((action: string, data: any) => {
    console.log('Queued action:', action, data);
  }, []);

  return {
    isOnline,
    isSyncing,
    lastSync,
    syncData,
    queueAction,
  };
}
