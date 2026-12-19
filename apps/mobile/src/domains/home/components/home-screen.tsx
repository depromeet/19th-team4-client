import { ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import { WebErrorView } from '@/components/web-error-view';
import { useWebBridge } from '@/hooks/use-web-bridge';

/**
 * 웹(apps/web)을 WebView 로 보여주고 브릿지로 연결합니다.
 */
export function HomeScreen({ path }: { path?: string }) {
  const { ref, webViewProps, failed, retry } = useWebBridge(path);

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
      <WebView
        ref={ref}
        {...webViewProps}
        startInLoadingState
        renderLoading={() => (
          <View className="absolute inset-0 items-center justify-center bg-gray-50">
            <ActivityIndicator />
          </View>
        )}
      />
      {failed && <WebErrorView onRetry={retry} />}
    </SafeAreaView>
  );
}
