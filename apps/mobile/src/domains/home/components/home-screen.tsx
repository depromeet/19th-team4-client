import { useWebBridge } from '@/hooks/use-web-bridge';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

/**
 * 웹(apps/web)을 WebView 로 보여주고 브릿지로 연결합니다.
 */
export function HomeScreen({ path }: { path?: string }) {
  const bridge = useWebBridge(path);

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
      <WebView
        {...bridge}
        startInLoadingState
        renderLoading={() => (
          <View className="absolute inset-0 items-center justify-center bg-gray-50">
            <ActivityIndicator />
          </View>
        )}
      />
    </SafeAreaView>
  );
}
