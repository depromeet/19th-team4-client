import type * as fs from 'node:fs';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { release } from './release.ts';

const { exec, extract, env } = vi.hoisted(() => ({
  exec: vi.fn(),
  extract: vi.fn(),
  env: vi.fn(),
}));
vi.mock('node:child_process', () => ({
  execFileSync: (cmd: string, args: string[], options: unknown) =>
    args[2] === 'env:get' ? env() : exec(cmd, args, options),
}));
vi.mock('./archive.ts', () => ({ extract }));
vi.mock('node:fs', async (importOriginal) => ({
  ...(await importOriginal<typeof fs>()),
  mkdirSync: vi.fn(),
  mkdtempSync: () => '/mock',
}));
const old = 'a'.repeat(40);
const next = 'b'.repeat(40);
const fail = () => {
  throw new Error('failed');
};
const calls = () => exec.mock.calls.map(([cmd, args]) => (cmd === 'gh' ? args[1] : args[2]));

beforeEach(() => {
  vi.stubEnv('CI', '');
  vi.stubEnv('GITHUB_ACTIONS', '');
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(process.stdout, 'write').mockReturnValue(true);
  extract.mockReturnValue(next);
  env.mockReturnValue('EXPO_PUBLIC_WEB_URL=https://moun.today\n');
  exec.mockImplementation((_cmd, args) => (args[1] === 'get' ? old : undefined));
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  exec.mockReset();
  extract.mockReset();
  env.mockReset();
});

it.each(['ios', 'android'] as const)(
  'submits only the validated %s archive and checks the write',
  (platform) => {
    const path = platform === 'ios' ? '/mock/moun.ipa' : '/mock/moun.aab';
    const variable = 'MOBILE_OTA_' + platform.toUpperCase() + '_RUNTIME';
    const target = [variable, '--repo', 'depromeet/19th-team4-client'];
    const options = ['--profile', 'production', '--platform', platform];
    let value = old;
    exec.mockImplementation((_cmd, args) => {
      if (args[1] === 'get') return value;
      if (args[1] === 'set') value = args.at(-1);
    });
    expect(release(platform)).toContain('갱신 확인 완료');
    expect(calls()).toEqual(['get', 'build', 'submit', 'get', 'set', 'get']);
    expect(exec.mock.calls[1]![1]).toEqual([
      '--yes',
      'eas-cli@28.5.0',
      'build',
      ...options,
      '--local',
      '--output',
      path,
    ]);
    expect(extract).toHaveBeenCalledWith(platform, path, 'https://moun.today');
    if (platform === 'ios')
      expect(exec.mock.calls[1]![2].env.SENTRY_DISABLE_AUTO_UPLOAD).toBe('true');
    expect(exec.mock.calls[2]![1]).toEqual([
      '--yes',
      'eas-cli@28.5.0',
      'submit',
      ...options,
      '--path',
      path,
      '--wait',
    ]);
    expect(exec.mock.calls[4]![1]).toEqual(['variable', 'set', ...target, '--body', next]);
  },
);

it('builds a production AAB and submits only to closed testing', () => {
  extract.mockReturnValue(old);
  release('android', 'closed');
  expect(calls()).toEqual(['get', 'build', 'submit', 'get']);
  expect(exec.mock.calls[1]![1]).toContain('production');
  expect(exec.mock.calls[2]![1].slice(2)).toEqual([
    'submit',
    '--profile',
    'closed',
    '--platform',
    'android',
    '--path',
    '/mock/moun.aab',
    '--wait',
    '--non-interactive',
  ]);
});

it('validates a supplied AAB without rebuilding or updating the baseline on submission failure', () => {
  exec.mockReturnValueOnce(old).mockImplementationOnce(fail);
  expect(() => release('android', 'closed', '/existing.aab')).toThrow('failed');
  expect(extract).toHaveBeenCalledWith('android', '/existing.aab', 'https://moun.today');
  expect(calls()).toEqual(['get', 'submit']);
  expect(exec.mock.calls[1]![1]).toContain('/existing.aab');
});

it('rejects closed testing for iOS', () => {
  expect(() => release('ios', 'closed')).toThrow('Android only');
  expect(exec).not.toHaveBeenCalled();
});

it.each(['', 'EXPO_PUBLIC_WEB_URL=http://localhost'])(
  'rejects invalid production URL %s before building',
  (value) => {
    env.mockReturnValue(value);
    expect(() => release('ios')).toThrow('EXPO_PUBLIC_WEB_URL');
    expect(exec).not.toHaveBeenCalled();
  },
);

it.each(['ios', 'android'] as const)('prints manual %s steps if gh is unavailable', (platform) => {
  exec.mockImplementationOnce(fail);
  release(platform);
  expect(calls()).toEqual(['get', 'build', 'submit']);
  const warning = vi.mocked(console.warn).mock.calls.at(-1)?.[0];
  expect(warning).toContain('MOBILE_OTA_' + platform.toUpperCase() + '_RUNTIME=' + next);
  expect(warning).toContain('19th-team4-client/settings/variables/actions');
});

it('does not recommend a manual update after a failed submission', () => {
  exec.mockImplementationOnce(fail).mockReturnValueOnce(undefined).mockImplementationOnce(fail);
  expect(() => release('ios')).toThrow();
  expect(console.warn).not.toHaveBeenCalledWith(expect.stringContaining(next));
});

it.each(['build', 'extract', 'submit', 'set'])('stops at failed %s without retrying', (step) => {
  if (step === 'extract') extract.mockImplementation(fail);
  exec.mockImplementation((_cmd, args) => {
    if (args[1] === step || args[2] === step) fail();
    return old;
  });
  expect(() => release('ios')).toThrow('failed');
  const steps = ['get', 'build', 'submit', 'get', 'set'];
  expect(calls()).toEqual(steps.slice(0, step === 'extract' ? 2 : steps.indexOf(step) + 1));
});

it('skips an unchanged runtime', () => {
  extract.mockReturnValue(old);
  expect(release('ios')).toContain('이미 동일');
  expect(calls()).not.toContain('set');
});
it('preserves a concurrent change', () => {
  exec
    .mockReturnValueOnce(old)
    .mockReturnValueOnce(undefined)
    .mockReturnValueOnce(undefined)
    .mockReturnValueOnce('c'.repeat(40));
  expect(() => release('android')).toThrow('변경');
  expect(calls()).not.toContain('set');
});
it('fails if the written value cannot be confirmed', () => {
  expect(() => release('ios')).toThrow('다릅니다');
  expect(calls()).toEqual(['get', 'build', 'submit', 'get', 'set', 'get']);
});
it.each(['CI', 'GITHUB_ACTIONS'])('blocks execution on %s', (key) => {
  vi.stubEnv(key, 'true');
  expect(() => release('ios')).toThrow('outside CI');
  expect(exec).not.toHaveBeenCalled();
});
