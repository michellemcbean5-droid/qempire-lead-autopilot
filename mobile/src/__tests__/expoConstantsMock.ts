// expo-constants mock for Vitest (aliased in vitest.config.ts).
// The real package pulls in react-native, which Node cannot parse.
// Tests mutate `mockExtra` to simulate app.json `extra` content.
export const mockExtra: Record<string, unknown> = {};

export default {
  expoConfig: {
    name: 'Q-Empire Lead Autopilot',
    slug: 'qempire-lead-autopilot',
    extra: mockExtra,
  },
  manifest: { extra: mockExtra },
};
