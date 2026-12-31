import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { extract } from './archive.ts';
import { mobile, type Platform, variable } from './ota.ts';

const repo = 'depromeet/19th-team4-client';

export function release(platform: Platform) {
  if (process.env.CI || process.env.GITHUB_ACTIONS)
    throw new Error('Run this release locally, outside CI');
  const name = variable(platform);
  const cli = ['--yes', 'eas-cli@28.5.0'];
  const webUrl = execFileSync(
    'npx',
    [
      ...cli,
      'env:get',
      'production',
      '--variable-name',
      'EXPO_PUBLIC_WEB_URL',
      '--format',
      'short',
      '--non-interactive',
    ],
    { cwd: mobile, encoding: 'utf8' },
  ).match(/^EXPO_PUBLIC_WEB_URL=(\S+)$/m)?.[1];
  if (!webUrl || new URL(webUrl).protocol !== 'https:')
    throw new Error('Set production EXPO_PUBLIC_WEB_URL to an HTTPS URL');
  const target = [name, '--repo', repo];
  const baseline = () =>
    execFileSync('gh', ['variable', 'get', ...target, '--json', 'value', '--jq', '.value'], {
      cwd: mobile,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
    }).trim();
  let previous: string | undefined;
  try {
    previous = baseline();
  } catch {
    console.warn('GitHub 기준값 조회 실패. 자동 갱신을 건너뛰고 빌드와 제출을 계속합니다.');
  }
  const downloads = join(homedir(), 'Downloads');
  mkdirSync(downloads, { recursive: true });
  const folder = mkdtempSync(join(downloads, 'moun-' + platform + '-'));
  const archive = join(folder, platform === 'ios' ? 'moun.ipa' : 'moun.aab');
  const eas = (command: string, ...args: string[]) =>
    execFileSync(
      'npx',
      [...cli, command, '--profile', 'production', '--platform', platform, ...args],
      {
        cwd: mobile,
        stdio: 'inherit',
        env:
          platform === 'ios' && command === 'build'
            ? { ...process.env, SENTRY_DISABLE_AUTO_UPLOAD: 'true' }
            : process.env,
      },
    );
  process.stdout.write('빌드 파일: ' + archive + '\n');
  eas('build', '--local', '--output', archive);
  const runtime = extract(platform, archive, webUrl);
  if (platform === 'android') {
    const config = JSON.parse(readFileSync(join(mobile, 'eas.json'), 'utf8'));
    if (config.submit.production.android.track !== 'internal')
      throw new Error('Google Play internal 트랙만 제출할 수 있습니다');
  }
  eas('submit', '--path', archive, '--wait');
  process.stdout.write('제출 완료: ' + archive + '\n');
  const manual = [
    '재제출하지 말고 최신 제출 내역과 대조한 뒤 필요하면 기준값을 수동으로 갱신하세요.',
    'https://github.com/' + repo + '/settings/variables/actions',
    name + '=' + runtime,
  ].join('\n');
  if (previous === undefined) {
    console.warn('GitHub 자동 갱신 생략. ' + manual);
    return;
  }
  try {
    const current = baseline();
    if (current === runtime) return '이미 동일한 기준값입니다';
    if (current !== previous) throw new Error('실행 중 기준값이 변경됐습니다.');
    execFileSync('gh', ['variable', 'set', ...target, '--body', runtime], {
      cwd: mobile,
      stdio: 'inherit',
    });
    if (baseline() !== runtime) throw new Error('GitHub 기준값이 제출 파일과 다릅니다.');
  } catch (error) {
    console.error('제출은 완료됐습니다. GitHub 갱신을 확인할 수 없습니다. ' + manual);
    throw error;
  }
  return name + '=' + runtime + ' 갱신 확인 완료';
}
