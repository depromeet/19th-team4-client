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
    await expect(page.getByText(/새 계정이 만들어져요/)).toBeVisible();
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
      const withdraw = page.getByRole('button', { name: '회원 탈퇴' });
      await withdraw.click();
      await expect(page.getByRole('alertdialog')).toBeVisible();
      await page.getByRole('button', { name: '취소' }).click();
      await page.evaluate(() => window.dispatchEvent(new Event('release-profile')));
      const profile = page.getByText('흙 속에 묻힌 보석');
      await expect(profile).toBeVisible();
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
      const methods: string[] = [];
      page.on('request', (req) => {
        if (new URL(req.url()).pathname === '/api/me') methods.push(req.method());
      });
      await page.goto(guide);
      const link = page.getByRole('link', { name: '회원 탈퇴하기' });
      await expect(link).toBeVisible();
      expect(methods).toEqual([]);
      await link.click();
      await expect(page).toHaveURL(confirmation);
      await page.getByRole('button', { name: '취소' }).click();
      await expect(page).toHaveURL('/my');
      expect(methods).not.toContain('DELETE');
    });

    test('탈퇴 실패 시 확인 창에서 재시도할 수 있고 성공 후에는 다시 로그인해야 한다', async ({
      page,
    }) => {
      await page.addInitScript(() => {
        const fetch = window.fetch.bind(window);
        let failed = false;
        window.fetch = (input, init) => {
          if (input === '/api/me' && init?.method === 'DELETE' && !failed) {
            failed = true;
            return Promise.resolve(
              Response.json({ message: '삭제하지 못했어요.' }, { status: 500 }),
            );
          }
          return fetch(input, init);
        };
      });
      await page.goto(confirmation);
      const confirm = page.getByRole('button', { name: '탈퇴하기' });
      await confirm.click();
      await expect(page.getByRole('alertdialog').getByRole('alert')).toHaveText(
        '삭제하지 못했어요.',
      );
      await confirm.click();
      await expect(confirm).toBeDisabled();
      await expect(page).toHaveURL('/');
      await page.goto(confirmation);
      await expect(page.getByRole('button', { name: '카카오 로그인' })).toBeVisible();
      await expect(page).toHaveURL(login);
      await expect(page.getByRole('alertdialog')).toHaveCount(0);
    });

    test('최종 확인 중 세션이 만료되면 탈퇴 주소를 보존하고 다시 로그인한다', async ({ page }) => {
      await page.addInitScript(() => {
        const fetch = window.fetch.bind(window);
        window.fetch = (input, init) =>
          input === '/api/me' && init?.method === 'DELETE'
            ? Promise.resolve(Response.json({ code: 'MISSING_ACCESS_TOKEN' }, { status: 401 }))
            : fetch(input, init);
      });
      await page.goto(confirmation);
      await page.getByRole('button', { name: '탈퇴하기' }).click();
      await expect(page.getByRole('button', { name: '카카오 로그인' })).toBeEnabled();
      await expect(page).toHaveURL(login);
      await expect(page.getByRole('alertdialog')).toHaveCount(0);
    });
  });
});
