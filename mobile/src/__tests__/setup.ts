// Vitest setup for the mobile app: React Native/Expo globals that the
// native runtime provides but plain Node does not.
(globalThis as Record<string, unknown>).__DEV__ = true;
