import React, { useRef, useEffect, useState } from 'react';
import { Platform, StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import type { WebViewErrorEvent, WebViewHttpErrorEvent } from 'react-native-webview/lib/WebViewTypes';
import { APP_CONFIG } from '../config';

interface WebAppScreenProps {
  deepLinkPath?: string | null;
  onClearDeepLink: () => void;
}

const WEB_URL = Platform.select({
  ios: APP_CONFIG.webAppUrlIos,
  android: APP_CONFIG.webAppUrl,
  default: APP_CONFIG.webAppUrl,
});

export function WebAppScreen({ deepLinkPath, onClearDeepLink }: WebAppScreenProps) {
  // react-native-webview 13.17 declares WebView as a generic class
  // (WebView<P = undefined>); with React 19 types a plain
  // useRef<WebView> makes every JSX prop check fail. ComponentRef
  // resolves the correct instance type.
  const webViewRef = useRef<React.ComponentRef<typeof WebView>>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (deepLinkPath && webViewRef.current) {
      // Parse the deep link and navigate within the WebView
      const path = deepLinkPath.replace('qempire-leads://', '');
      const navigateScript = `
        if (window.location.pathname !== '/${path}') {
          window.history.pushState({}, '', '/${path}');
          window.dispatchEvent(new PopStateEvent('popstate'));
        }
        true;
      `;
      webViewRef.current.injectJavaScript(navigateScript);
      onClearDeepLink();
    }
  }, [deepLinkPath, onClearDeepLink]);

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      console.log('Message from WebView:', data);
    } catch {
      console.log('Raw message from WebView:', event.nativeEvent.data);
    }
  };

  const injectedJavaScript = `
    (function() {
      // Notify native app when page is ready
      window.ReactNativeWebView = window.ReactNativeWebView || {};
      
      // Expose a bridge for the web app to communicate with native
      window.NativeBridge = {
        postMessage: function(message) {
          if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
            window.ReactNativeWebView.postMessage(JSON.stringify(message));
          }
        }
      };

      // Override console.log to send to native
      const originalLog = console.log;
      console.log = function(...args) {
        originalLog.apply(console, args);
        try {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'console', level: 'log', args }));
        } catch(e) {}
      };

      true;
    })();
  `;

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ uri: WEB_URL }}
        style={styles.webview}
        onLoadStart={() => {
          setLoading(true);
          setError(null);
        }}
        onLoadEnd={() => setLoading(false)}
        onError={(syntheticEvent: WebViewErrorEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.error('WebView error:', nativeEvent);
          setError(nativeEvent.description || 'Failed to load page');
          setLoading(false);
        }}
        onHttpError={(syntheticEvent: WebViewHttpErrorEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.error('WebView HTTP error:', nativeEvent.statusCode, nativeEvent.description);
          setError(`HTTP ${nativeEvent.statusCode}: ${nativeEvent.description || 'Request failed'}`);
          setLoading(false);
        }}
        onMessage={handleMessage}
        injectedJavaScript={injectedJavaScript}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        allowsBackForwardNavigationGestures={true}
        pullToRefreshEnabled={true}
        cacheEnabled={true}
        sharedCookiesEnabled={true}
        thirdPartyCookiesEnabled={true}
        mixedContentMode="compatibility"
        originWhitelist={['*']}
      />
      {loading && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#0A84FF" />
        </View>
      )}
      {error && (
        <View style={styles.errorOverlay}>
          <Text style={styles.errorText}>Failed to load app</Text>
          <Text style={styles.errorSubtext}>{error}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  overlay: {
    position: "absolute", top: 0, right: 0, bottom: 0, left: 0,
    backgroundColor: '#E6F4FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorOverlay: {
    position: "absolute", top: 0, right: 0, bottom: 0, left: 0,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#EF4444',
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
});
