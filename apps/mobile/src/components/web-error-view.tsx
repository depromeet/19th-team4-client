import { Pressable, Text, View } from 'react-native';

/** 웹을 불러오지 못했을 때 보여주는 화면 */
export function WebErrorView({ onRetry }: { onRetry: () => void }) {
  return (
    <View className="absolute inset-0 items-center justify-center gap-4 bg-gray-50 px-6">
      <Text className="text-center text-lg font-semibold">화면을 불러오지 못했어요</Text>
      <Text className="text-center text-gray-500">
        네트워크 상태를 확인한 뒤 다시 시도해 주세요.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onRetry}
        className="rounded-xl bg-black px-6 py-3"
      >
        <Text className="font-semibold text-white">다시 시도</Text>
      </Pressable>
    </View>
  );
}
