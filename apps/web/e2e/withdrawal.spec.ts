import { expect, test } from '@playwright/test';

import { signIn } from './session';

test.describe('회원 탈퇴', () => {
  const guide = '/terms/withdrawal';
  const confirmation = '/my?dialog=withdraw';
  const login = '/login?returnTo=' + encodeURIComponent(confirmation);

  test('비로그인 사용자가 이메일 요청 방법을 확인하고 카카오 인증 후 확인 창으로 돌아온다', async ({
    page,
  }) => {
    await page.goto(guide);
    await expect(page.getByRole('heading', { name: '계정 삭제 안내' })).toBeVisible();
    const href = await page
      .getByRole('link', { name: '이메일로 삭제 요청하기' })
      .getAttribute('href');
    const mail = new URL(href!);
    expect(mail.protocol).toBe('mailto:');
    expect(mail.pathname).toBe('depromeet-19th-team-4@googlegroups.com');
    expect(mail.searchParams.get('subject')).toBe('[모운] 계정 삭제 요청');
    expect(mail.searchParams.get('body')).toContain('본인 확인');

    const link = page.getByRole('link', { name: '회원 탈퇴하기' });
    await expect(link).toHaveAttribute('href', confirmation);

    await link.click();
    await expect(page).toHaveURL(login);
    await expect(page.getByRole('heading', { name: '로그인이 필요해요' })).toBeVisible();

    await page.context().route('**/auth/kakao/login?*', async (route) => {
      const url = new URL(route.request().url());
      expect(url.searchParams.get('returnTo')).toBe(confirmation);
      await signIn({ context: page.context() });
      // WebKit의 route.fulfill은 3xx를 지원하지 않는다.
      return route.fulfill({
        contentType: 'text/html',
        body: `<script>location.replace('${confirmation}')</script>`,
      });
    });
    await page.getByRole('button', { name: '카카오 로그인' }).click();
    await expect(page.getByRole('alertdialog', { name: '정말 탈퇴할까요?' })).toBeVisible();
    await expect(page).toHaveURL(confirmation);
  });

  test('비로그인 상태로 확인 창에 직접 접근하면 마이페이지를 렌더링하기 전에 로그인으로 이동한다', async ({
    page,
  }) => {
    const requests: string[] = [];
    page.on('request', (req) => requests.push(new URL(req.url()).pathname));
    const response = await page.goto(confirmation);
    expect(response?.request().redirectedFrom()?.url()).toContain(confirmation);
    await expect(page.getByRole('button', { name: '카카오 로그인' })).toBeVisible();
    expect(requests).not.toContain('/api/me');
    await expect(page).toHaveURL(login);
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect(page.getByRole('main').getByText(/새 계정이 만들어져요/)).toBeVisible();
    await page.getByRole('link', { name: '계정 삭제 안내로 돌아가기' }).click();
    await expect(page).toHaveURL(guide);
    await expect(page.getByRole('link', { name: '이메일로 삭제 요청하기' })).toBeVisible();
  });

  test('로그인 실패 시 복귀 주소를 유지하고 다시 시도할 수 있다', async ({ page }) => {
    await page.goto(login + '&loginError=1');
    await expect(
      page.getByRole('alert').filter({ hasText: '로그인을 완료하지 못했어요' }),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: '카카오 로그인' })).toBeEnabled();
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
  });

  test('마이페이지 하위 주소도 로그인 후 돌아갈 수 있다', async ({ page }) => {
    await page.goto('/my/notices');
    await expect(page).toHaveURL('/login?returnTo=%2Fmy%2Fnotices');
    await expect(page.getByText('로그인하면 마이페이지로 돌아가요.')).toBeVisible();
    await expect(page.getByText(/탈퇴/)).toHaveCount(0);
  });

  test('목 모드에서 재인증 없이 탈퇴하면 목 데이터와 세션이 초기화된다', async ({
    page,
    context,
  }) => {
    await context.addCookies([
      { name: 'moun-access', value: 'mock', domain: 'localhost', path: '/', httpOnly: true },
      { name: 'moun-refresh', value: 'mock', domain: 'localhost', path: '/api', httpOnly: true },
    ]);
    await page.goto('/my');
    await expect(page.getByRole('link', { name: '로그인 정보 카카오' })).toBeVisible();
    await page.getByRole('button', { name: '회원 탈퇴' }).click();
    await page.getByRole('button', { name: '탈퇴하기' }).click();

    await expect(page).toHaveURL('/');
    expect((await context.cookies()).map(({ name }) => name)).not.toContain('moun-refresh');
    await page.goto('/my');
    await expect(page).toHaveURL('/login?returnTo=%2Fmy');
    const state = await page.evaluate(() => sessionStorage.getItem('mock-api-state-v6'));
    expect(JSON.parse(state!)).toMatchObject({ signedIn: false });
  });

  test.describe('로그인한 계정', () => {
    test.beforeEach(signIn);

    test('프로필이 늦어도 알림과 탈퇴 창을 독립적으로 표시하고 프로필을 다시 요청하지 않는다', async ({
      page,
    }) => {
      await page.addInitScript(() => {
        const fetch = window.fetch.bind(window);
        window.fetch = async (input, init) => {
          if (input === '/api/me') {
            const count = Number(sessionStorage.getItem('profile-requests'));
            sessionStorage.setItem('profile-requests', String(count + 1));
            await new Promise<void>((resolve) =>
              window.addEventListener('release-profile', () => resolve(), { once: true }),
            );
          }
          return fetch(input, init);
        };
      });
      await page.goto('/my');
      await expect(page.getByLabel('내 정보를 불러오는 중')).toBeVisible();
      await expect(page.getByRole('switch', { name: '아침 운세' })).toBeVisible();
      const loginInfo = page.getByRole('link', { name: '로그인 정보' });
      await expect(loginInfo).toHaveAccessibleName('로그인 정보');
      const withdraw = page.getByRole('button', { name: '회원 탈퇴' });
      await withdraw.click();
      await expect(page.getByRole('alertdialog')).toBeVisible();
      await page.getByRole('button', { name: '취소' }).click();
      await page.evaluate(() => window.dispatchEvent(new Event('release-profile')));
      const profile = page.getByText('흙 속에 묻힌 보석');
      await expect(profile).toBeVisible();
      await expect(loginInfo).toHaveAccessibleName('로그인 정보 카카오');
      await withdraw.click();
      await expect(page.getByRole('alertdialog')).toBeVisible();
      await expect(profile).toBeVisible();
      expect(await page.evaluate(() => sessionStorage.getItem('profile-requests'))).toBe('1');
    });

    test('프로필 인증이 만료되고 토큰 갱신도 거부되면 로그인 후 복귀할 주소를 보존한다', async ({
      page,
    }) => {
      await page.addInitScript(() => {
        const fetch = window.fetch.bind(window);
        window.fetch = (input, init) => {
          if (input === '/api/me' || input === '/api/auth/refresh')
            return Promise.resolve(Response.json({ code: 'UNAUTHORIZED' }, { status: 401 }));
          return fetch(input, init);
        };
      });
      await page.goto(confirmation);
      await expect(page).toHaveURL(login);
      await expect(page.getByRole('button', { name: '카카오 로그인' })).toBeVisible();
      await expect(page.getByRole('alertdialog')).toHaveCount(0);
    });

    test('로그인 상태에서는 바로 확인 창을 열고 취소하면 삭제 요청을 보내지 않는다', async ({
      page,
    }) => {
      const requests: string[] = [];
      page.on('request', (req) => {
        requests.push(new URL(req.url()).pathname);
      });
      await page.goto(guide);
      const link = page.getByRole('link', { name: '회원 탈퇴하기' });
      await expect(link).toBeVisible();
      expect(requests).not.toContain('/api/me');
      await page.evaluate(() => sessionStorage.setItem('flow-draft', '{}'));
      await link.click();
      await expect(page).toHaveURL(confirmation);
      await page.getByRole('button', { name: '취소' }).click();
      await expect(page).toHaveURL('/my');
      expect(requests).not.toContain('/auth/withdrawal');
      expect(await page.evaluate(() => sessionStorage.getItem('flow-draft'))).toBe('{}');
    });

    test('탈퇴 확인 시 초안을 지우고 계정이 다르면 재인증을 다시 시도한다', async ({ page }) => {
      let attempts = 0;
      await page.context().route('**/auth/withdrawal', async (route) => {
        expect(route.request().method()).toBe('POST');
        const path = ++attempts === 1 ? confirmation + '&withdrawalError=mismatch' : '/';
        await route.fulfill({
          contentType: 'text/html',
          body: `<script>location.replace('${path}')</script>`,
        });
      });
      await page.goto(confirmation);
      await page.evaluate(() => sessionStorage.setItem('flow-draft', '{}'));
      await expect(page.getByText(/가입한 카카오 계정으로/)).toBeVisible();
      expect(attempts).toBe(0);
      const confirm = page.getByRole('button', { name: '탈퇴하기' });
      await confirm.click();
      await expect(page.getByRole('alertdialog').getByRole('alert')).toContainText('계정과 달라요');
      expect(await page.evaluate(() => sessionStorage.getItem('flow-draft'))).toBeNull();
      await confirm.click();
      await expect(page).toHaveURL('/');
      expect(attempts).toBe(2);
    });

    test('오류가 표시된 창을 닫으면 다시 열어도 오류가 남지 않는다', async ({ page }) => {
      await page.goto(confirmation + '&withdrawalError=failed');
      const dialog = page.getByRole('alertdialog');
      await expect(dialog.getByRole('alert')).toContainText('다시 시도');
      await dialog.getByRole('button', { name: '취소' }).click();
      await expect(page).toHaveURL('/my');
      await page.getByRole('button', { name: '회원 탈퇴' }).click();
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole('alert')).toHaveCount(0);
    });
  });
});
