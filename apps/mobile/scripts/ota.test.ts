import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getConfig } from 'expo/config';
import { strToU8, zipSync } from 'fflate';
import plist from 'simple-plist';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { expo } from '../app.json';
import { extract } from './archive.ts';
import { artifact, compare, fingerprint, mobile, updatesUrl, validateConfig } from './ota.ts';

const hash = 'a'.repeat(40);
let directory: string;
let file: string;
beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), 'moun-ota-'));
  file = join(directory, 'fixture');
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(directory, { recursive: true, force: true });
});

it.each(['ios', 'android'] as const)(
  'checks the %s variable and rejects missing or malformed values',
  (platform) => {
    const key = 'MOBILE_OTA_' + platform.toUpperCase() + '_RUNTIME';
    vi.stubEnv(key, undefined);
    expect(() => compare(platform, hash)).toThrow(key);
    vi.stubEnv(key, 'invalid');
    expect(() => compare(platform, hash)).toThrow();
    vi.stubEnv(key, hash);
    expect(compare(platform, hash)).toBe('compatible');
    expect(compare(platform, '0'.repeat(40))).toBe('needs-build');
    expect(() => compare(platform, 'bad')).toThrow();
  },
);
it.each(['A'.repeat(40), hash + '\n', hash.slice(1), hash + '0'])(
  'rejects invalid fingerprint %s',
  (value) => {
    expect(() => fingerprint(value)).toThrow();
  },
);
it('only accepts a 40 digit lowercase SHA with exactly one newline in PR artifacts', () => {
  expect(artifact(file)).toBeUndefined();
  for (const value of [hash, hash + '\n\n', hash.toUpperCase() + '\n', hash + '\nkey=value']) {
    writeFileSync(file, value);
    expect(artifact(file)).toBeUndefined();
  }
  writeFileSync(file, hash + '\n');
  expect(artifact(file)).toBe(hash);
});
it.each(['ios', 'android'] as const)('uses the same %s plugins in CI and EAS Build', (platform) => {
  vi.stubEnv('MOUN_PLATFORM', platform);
  vi.stubEnv('EAS_BUILD_PLATFORM', undefined);
  const config = getConfig(mobile).exp;
  validateConfig(config, platform);
  expect(config.plugins).toEqual(
    platform === 'android'
      ? [...expo.plugins, './plugins/with-adaptive-icon-inset.cjs']
      : expo.plugins,
  );
  vi.stubEnv('MOUN_PLATFORM', undefined);
  vi.stubEnv('EAS_BUILD_PLATFORM', platform);
  expect(getConfig(mobile).exp.plugins).toEqual(config.plugins);
});

it('rejects conflicting build and update platforms', () => {
  vi.stubEnv('MOUN_PLATFORM', 'ios');
  vi.stubEnv('EAS_BUILD_PLATFORM', 'android');
  expect(() => getConfig(mobile)).toThrow('must match');
});

it('rejects unexpected identifiers, project, URL and runtime policy', () => {
  const { exp: expo } = getConfig(mobile);
  expect(() =>
    validateConfig({ ...expo, ios: { ...expo.ios, bundleIdentifier: 'wrong' } }, 'ios'),
  ).toThrow();
  expect(() =>
    validateConfig({ ...expo, android: { ...expo.android, package: 'wrong' } }, 'android'),
  ).toThrow();
  expect(() =>
    validateConfig({ ...expo, extra: { ...expo.extra, eas: { projectId: 'other' } } }, 'ios'),
  ).toThrow();
  expect(() => validateConfig({ ...expo, updates: { url: 'other' } }, 'ios')).toThrow();
  expect(() =>
    validateConfig({ ...expo, runtimeVersion: { policy: 'appVersion' } }, 'android'),
  ).toThrow();
});

it('validates IPA metadata and requires a single app', () => {
  const metadata = {
    EXUpdatesEnabled: true,
    EXUpdatesURL: updatesUrl,
    EXUpdatesRequestHeaders: { 'expo-channel-name': 'production' },
  };
  const files = {
    'Payload/Moun.app/Info.plist': strToU8(''),
    'Payload/Moun.app/EXConstants.bundle/app.config': strToU8(JSON.stringify(expo)),
    'Payload/Moun.app/EXUpdates.bundle/fingerprint': strToU8(hash + '\n'),
  };
  const ipa = (options: Partial<typeof metadata> = {}, extra: Record<string, Uint8Array> = {}) => {
    writeFileSync(
      file,
      zipSync({
        ...files,
        'Payload/Moun.app/main.jsbundle': strToU8('https://moun.today'),
        ...extra,
        'Payload/Moun.app/Expo.plist': strToU8(plist.stringify({ ...metadata, ...options })),
      }),
    );
    return extract('ios', file);
  };
  expect(ipa()).toBe(hash);
  expect(() => extract('ios', file, 'https://other.example')).toThrow('EXPO_PUBLIC_WEB_URL');
  expect(() => ipa({}, { 'Payload/Moun.app/main.jsbundle': strToU8('') })).toThrow('Empty');
  writeFileSync(file, zipSync(files));
  expect(() => extract('ios', file)).toThrow('main.jsbundle');
  expect(() => ipa({ EXUpdatesEnabled: false })).toThrow();
  expect(() => ipa({ EXUpdatesURL: 'wrong' })).toThrow();
  expect(() => ipa({ EXUpdatesRequestHeaders: { 'expo-channel-name': 'preview' } })).toThrow();
  expect(() => ipa({}, { 'Payload/Other.app/Info.plist': strToU8('') })).toThrow();
});
it('checks AAB channel, URL, embedded config and fingerprint', () => {
  const channel = '{"expo-channel-name":"production"}';
  const aab = (
    manifest = channel + updatesUrl,
    config = expo,
    runtime = hash,
    bundle = 'https://moun.today',
  ) => {
    writeFileSync(
      file,
      zipSync({
        'base/manifest/AndroidManifest.xml': strToU8(manifest),
        'base/assets/app.config': strToU8(JSON.stringify(config)),
        'base/assets/fingerprint': strToU8(runtime),
        'base/assets/index.android.bundle': strToU8(bundle),
      }),
    );
    return extract('android', file);
  };
  expect(aab()).toBe(hash);
  expect(extract('android', file, 'https://moun.today')).toBe(hash);
  expect(() => extract('android', file, 'https://other.example')).toThrow('EXPO_PUBLIC_WEB_URL');
  expect(() => aab(undefined, expo, hash, '')).toThrow('Empty');
  expect(() => aab(channel)).toThrow();
  expect(() => aab(updatesUrl)).toThrow();
  expect(() => aab(undefined, { ...expo, updates: { url: 'wrong' } })).toThrow();
  expect(() => aab(undefined, undefined, 'bad')).toThrow();
});
