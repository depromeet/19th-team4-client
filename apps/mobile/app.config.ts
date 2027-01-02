import type { ConfigContext, ExpoConfig } from 'expo/config';

export default function appConfig({ config }: ConfigContext): Partial<ExpoConfig> {
  const buildPlatform = process.env.EAS_BUILD_PLATFORM;
  const platform = process.env.MOUN_PLATFORM;
  if (buildPlatform && platform && buildPlatform !== platform) {
    throw new Error('EAS_BUILD_PLATFORM and MOUN_PLATFORM must match');
  }

  // Android 전용 플러그인을 iOS fingerprint 계산에서 제외한다.
  if ((buildPlatform ?? platform) !== 'android') return config;
  return {
    ...config,
    plugins: [...(config.plugins ?? []), './plugins/with-adaptive-icon-inset.cjs'],
  };
}
