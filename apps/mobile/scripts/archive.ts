import { readFileSync } from 'node:fs';
import { unzipSync } from 'fflate';
import plist from 'simple-plist';
import { fingerprint, type Platform, updatesUrl, validateConfig } from './ota.ts';

type ExpoPlist = {
  EXUpdatesRequestHeaders: Record<string, string>;
  EXUpdatesEnabled: boolean;
  EXUpdatesURL: string;
};

export function extract(platform: Platform, path: string) {
  const ios = platform === 'ios';
  const entries = unzipSync(readFileSync(path), {
    filter: ({ name }) =>
      ios
        ? /^Payload\/[^/]+\.app\/(Info\.plist|Expo\.plist|EXConstants\.bundle\/app\.config|EXUpdates\.bundle\/fingerprint)$/.test(
            name,
          )
        : /^base\/(manifest\/AndroidManifest\.xml|assets\/(app\.config|fingerprint))$/.test(name),
  });
  function read(name: string) {
    const data = entries[name];
    if (!data) throw new Error('Missing archive entry: ' + name);
    return Buffer.from(data);
  }
  let config: Buffer;
  let runtime: Buffer;
  if (ios) {
    const apps = Object.keys(entries).filter((name) => name.endsWith('/Info.plist'));
    if (apps.length !== 1) throw new Error('Expected one app in IPA');
    const app = apps[0]!.slice(0, -'Info.plist'.length);
    const expo = plist.parse<ExpoPlist>(read(app + 'Expo.plist'));
    if (
      expo.EXUpdatesRequestHeaders['expo-channel-name'] !== 'production' ||
      expo.EXUpdatesEnabled !== true ||
      expo.EXUpdatesURL !== updatesUrl
    )
      throw new Error('Expected production IPA');
    config = read(app + 'EXConstants.bundle/app.config');
    runtime = read(app + 'EXUpdates.bundle/fingerprint');
  } else {
    const manifest = read('base/manifest/AndroidManifest.xml');
    if (!manifest.includes('{"expo-channel-name":"production"}') || !manifest.includes(updatesUrl))
      throw new Error('Expected production AAB');
    config = read('base/assets/app.config');
    runtime = read('base/assets/fingerprint');
  }
  validateConfig(JSON.parse(config.toString()), platform);
  return fingerprint(runtime.toString().replace(/\n$/, ''));
}
