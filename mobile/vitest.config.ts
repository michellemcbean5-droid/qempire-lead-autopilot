import { defineConfig } from 'vitest/config';
import path from 'node:path';

// Mobile unit tests run in plain Node. Two native-only pieces are
// substituted here:
//  - AsyncStorage (ESM build Node can't load) → in-memory mock
//  - the __DEV__ global (provided by Metro at runtime) → setup file
export default defineConfig({
  resolve: {
    alias: {
      '@react-native-async-storage/async-storage': path.resolve(__dirname, 'src/__tests__/asyncStorageMock.ts'),
      'expo-constants': path.resolve(__dirname, 'src/__tests__/expoConstantsMock.ts'),
    },
  },
  test: {
    include: ['src/__tests__/**/*.test.ts'],
    environment: 'node',
    setupFiles: ['src/__tests__/setup.ts'],
  },
});
