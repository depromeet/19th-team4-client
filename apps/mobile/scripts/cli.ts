import { appendFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { artifact, compare, mobile, validateConfig } from './ota.ts';

async function main() {
  const [command, platform, value, ...extra] = process.argv.slice(2);
  if (command === 'artifacts' && !platform) {
    for (const os of ['ios', 'android']) {
      if (process.env[os.toUpperCase()] !== 'success') continue;
      const runtime = artifact(
        join(process.env.RUNNER_TEMP!, 'runtimes', 'runtime-' + os, 'runtime'),
      );
      if (runtime) appendFileSync(process.env.GITHUB_OUTPUT!, os + '=' + runtime + '\n');
    }
    return;
  }
  if (platform !== 'ios' && platform !== 'android') throw new Error('Expected ios or android');
  // PR 결과 보고는 패키지를 설치하지 않는 별도 러너에서 해시만 비교한다.
  if (command === 'report' && value && !extra.length) return compare(platform, value);
  process.env.MOUN_PLATFORM = platform;
  const { getConfig } = await import('expo/config');
  validateConfig(getConfig(mobile).exp, platform);
  if (command === 'release' && platform === 'android' && value === '--closed') {
    if (
      extra.length &&
      !(extra.length === 2 && extra[0] === '--path' && extra[1]?.endsWith('.aab'))
    )
      throw new Error('Expected --closed [--path <file.aab>]');
    return (await import('./release.ts')).release(
      'android',
      'closed',
      extra[1] ? resolve(extra[1]) : undefined,
    );
  }
  if (extra.length === 0) {
    if (command === 'check' && value) return compare(platform, value);
    if (command === 'extract' && value)
      return (await import('./archive.ts')).extract(platform, value);
    if (command === 'release' && value === undefined)
      return (await import('./release.ts')).release(platform);
  }
  throw new Error(
    'Expected check <platform> <runtime>, extract <platform> <file> or release <platform>',
  );
}

main()
  .then((result) => {
    if (result) process.stdout.write(result + '\n');
  })
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
