export type RootStackParamList = {
  Loading: undefined;
  Subscription: undefined;
  WebApp: { deepLinkPath?: string };
};

export type AppScreen = 'loading' | 'subscription' | 'webapp';
