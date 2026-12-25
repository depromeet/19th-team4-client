import { appendFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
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
  validateConfig(JSON.parse(readFileSync(join(mobile, 'app.json'), 'utf8')).expo, platform);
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
