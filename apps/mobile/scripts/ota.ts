import type { ExpoConfig } from 'expo/config';
import { lstatSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const mobile = fileURLToPath(new URL('../', import.meta.url));
const project = 'b3be471e-cf67-48fd-9777-82978d9d1edb';
export const updatesUrl = 'https://u.expo.dev/' + project;
export type Platform = 'ios' | 'android';

export function validateConfig(config: ExpoConfig, platform: Platform) {
  const id = platform === 'ios' ? config.ios?.bundleIdentifier : config.android?.package;
  if (
    config.extra?.eas?.projectId !== project ||
    id !== 'com.depromeet.moun' ||
    config.updates?.url !== updatesUrl ||
    typeof config.runtimeVersion !== 'object' ||
    config.runtimeVersion?.policy !== 'fingerprint'
  ) {
    throw new Error('Unexpected Expo project, application identifier or update config');
  }
}

export function fingerprint(value: string | undefined) {
  if (!value || !/^[0-9a-f]{40}$/.test(value)) throw new Error('Invalid runtime fingerprint');
  return value;
}

export function variable(platform: Platform) {
  return 'MOBILE_OTA_' + platform.toUpperCase() + '_RUNTIME';
}

export function compare(platform: Platform, candidate: string) {
  const name = variable(platform);
  const expected =
    platform === 'ios'
      ? process.env.MOBILE_OTA_IOS_RUNTIME
      : process.env.MOBILE_OTA_ANDROID_RUNTIME;
  if (!expected)
    throw new Error('Set the repository variable ' + name + ' from the submitted build');
  const result = fingerprint(expected) === fingerprint(candidate) ? 'compatible' : 'needs-build';
  console.error(platform, 'production=' + expected, 'candidate=' + candidate);
  return result;
}

export function artifact(path: string) {
  const stat = lstatSync(path, { throwIfNoEntry: false });
  if (!stat?.isFile() || stat.size !== 41) return;
  const value = readFileSync(path, 'utf8');
  if (/^[a-f0-9]{40}\n$/.test(value)) return value.slice(0, 40);
}
