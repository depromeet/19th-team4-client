import { expect, test } from '@playwright/test';

import { signIn } from './session';

test.describe('마이페이지', () => {
  test.beforeEach(signIn);

  test('프로필·기록 요약을 보여주고, 내 사주 풀이로 이동한다', async ({ page }) => {
    await page.goto('/my');
    await expect(page.getByRole('heading', { name: '마이페이지' })).toBeVisible();
    await expect(page.getByText('흙 속에 묻힌 보석')).toBeVisible();
    await expect(page.getByText('2001.01.18 21:05 · 양력 · 여성')).toBeVisible();
    await expect(page.getByText('48개')).toBeVisible();
    await expect(page.getByRole('link', { name: '문의하기' })).toBeVisible();

    await page.getByRole('link', { name: '내 사주 풀이 다시 보기' }).click();
    await expect(page).toHaveURL(/\/saju\/me$/);
    await expect(page.getByRole('heading', { name: '지난 한 해' }).first()).toBeVisible();
  });

  test('다시 보기는 고른 분야를 보여주고 홈 버튼으로 끝나며, 닫으면 마이페이지로 돌아온다', async ({
    page,
  }) => {
    await page.goto('/home');
    await page.goto('/my');
    await page.getByRole('link', { name: '내 사주 풀이 다시 보기' }).click();
    await expect(page).toHaveURL(/\/saju\/me$/);
    await expect(page.getByRole('heading', { name: '취업운', exact: true }).first()).toBeAttached();
    await expect(page.getByRole('heading', { name: '고민 분야' })).toHaveCount(0);

    const guide = page.getByRole('region', { name: '돌을 하나씩 쌓아 소원을 이뤄요' });
    await guide.scrollIntoViewIfNeeded();
    await expect(guide.getByRole('link', { name: '홈으로 가기' })).toHaveAttribute('href', '/home');

    // 앵커로 이동한 뒤에도 한 번에 닫히고, 마이페이지의 뒤로 가기는 결과로 되돌아가지 않는다.
    await page.getByRole('link', { name: '내려서 하나씩 확인해 보세요' }).click();
    await expect(page).toHaveURL(/\/saju\/me#/);
    await page.getByRole('button', { name: '결과 닫기' }).click();
    await expect(page).toHaveURL(/\/my$/);
    await page.getByRole('button', { name: '뒤로 가기' }).click();
    await expect(page).toHaveURL(/\/home$/);
  });

  test('사주가 없는 계정도 마이의 통계를 볼 수 있다', async ({ page }) => {
    await page.addInitScript(() => {
      const fetch = window.fetch.bind(window);
      window.fetch = (input, init) =>
        input === '/api/me'
          ? Promise.resolve(
              Response.json({
                status: 200,
                data: {
                  saju: null,
                  stackedStoneCount: 0,
                  fulfilledWishCount: 0,
                  longestStreakDays: 0,
                },
              }),
            )
          : fetch(input, init);
    });
    await page.goto('/my');
    await expect(page.getByText('아직 사주 정보가 없어요')).toBeVisible();
    await expect(page.getByText('쌓은 돌')).toBeVisible();
    await expect(page.getByRole('link', { name: '문의하기' })).toBeVisible();
    await expect(page.getByRole('link', { name: '내 사주 풀이 다시 보기' })).toHaveCount(0);
  });

  test('알림 스위치는 저장을 기다리지 않고 바뀌고, 저장되는 동안 잠기며, 새로고침해도 유지된다', async ({
    page,
  }) => {
    await page.goto('/my');
    const evening = page.getByRole('switch', { name: '밤 기록 알림' });
    await expect(evening).toHaveAttribute('aria-checked', 'true');

    const saved = page.waitForResponse(
      (response) =>
        response.request().method() === 'PATCH' &&
        response.url().endsWith('/api/v1/me/notification-settings'),
    );
    await evening.click();
    await expect(evening).toHaveAttribute('aria-checked', 'false');
    await expect(page.getByRole('switch', { name: '아침 운세' })).toBeDisabled();
    expect((await saved).ok()).toBe(true);
    await expect(page.getByRole('switch', { name: '아침 운세' })).toBeEnabled();

    await page.reload();
    await expect(page.getByRole('switch', { name: '밤 기록 알림' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
  });

  test('알림 저장에 실패하면 표시가 원래 설정으로 돌아간다', async ({ page }) => {
    await page.addInitScript(() => {
      const failSave = new Promise<void>((resolve) => {
        window.addEventListener('fail-save', () => resolve(), { once: true });
      });
      const fetch = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        if (
          typeof input === 'string' &&
          input.endsWith('/me/notification-settings') &&
          init?.method === 'PATCH'
        ) {
          await failSave;
          return new Response(null, { status: 500 });
        }
        return fetch(input, init);
      };
    });
    await page.goto('/my');
    const evening = page.getByRole('switch', { name: '밤 기록 알림' });
    await expect(evening).toHaveAttribute('aria-checked', 'true');
    await evening.click();
    await expect(evening).toHaveAttribute('aria-checked', 'false');
    await expect(evening).toBeDisabled();

    await page.evaluate(() => window.dispatchEvent(new Event('fail-save')));
    await expect(
      page.getByRole('alert').filter({ hasText: '알림 설정을 바꾸지 못했어요' }),
    ).toBeVisible();
    await expect(evening).toHaveAttribute('aria-checked', 'true');
    await expect(evening).toBeEnabled();
  });

  test('확인 창은 URL 로 열리고, 뒤로 가거나 취소하면 닫히며 다시 열리지 않는다', async ({
    page,
  }) => {
    await page.goto('/my');
    const dialog = page.getByRole('alertdialog', { name: '정말 탈퇴할까요?' });

    await page.getByRole('button', { name: '회원 탈퇴' }).click();
    await expect(page).toHaveURL(/\?dialog=withdraw$/);
    await expect(dialog).toBeVisible();
    await page.goBack();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/my$/);

    await page.getByRole('button', { name: '회원 탈퇴' }).click();
    await dialog.getByRole('button', { name: '취소' }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/my$/);
    await page.goBack();
    await expect(dialog).toBeHidden();
  });

  test('로그아웃하면 초안을 지우고 처음으로 가며, 다시 들어오면 로그인을 안내한다', async ({
    page,
  }) => {
    await page.goto('/my');
    await page.evaluate(() => {
      sessionStorage.setItem('flow-draft', JSON.stringify({ readingId: 'reading-1' }));
      sessionStorage.setItem('auth-tokens', JSON.stringify({ accessToken: 'test-token' }));
      sessionStorage.setItem(
        'onboarding-status',
        JSON.stringify({ hasSajuProfile: true, hasActiveWish: false }),
      );
    });
    await page.getByRole('button', { name: '로그아웃' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: '로그아웃' }).click();

    // 전체를 다시 불러오므로 넉넉히 기다린다.
    await expect(page).toHaveURL(/\/$/, { timeout: 10_000 });
    await expect(page.getByRole('link', { name: '처음 왔어요' })).toBeVisible();
    expect(await page.evaluate(() => sessionStorage.getItem('flow-draft'))).toBeNull();
    expect(await page.evaluate(() => sessionStorage.getItem('auth-tokens'))).toBeNull();
    expect(await page.evaluate(() => sessionStorage.getItem('onboarding-status'))).toBeNull();
    await page.goto('/my');
    await expect(page).toHaveURL('/login?returnTo=%2Fmy');
    await expect(page.getByRole('heading', { name: '로그인이 필요해요' })).toBeVisible();
  });

  test('탈퇴하면 DELETE 를 보내고 처음으로 간다', async ({ page }) => {
    await page.goto('/my');
    await page.getByRole('button', { name: '회원 탈퇴' }).click();
    const request = page.waitForRequest((req) => req.method() === 'DELETE');
    await page.getByRole('button', { name: '탈퇴하기' }).click();
    expect((await request).url()).toMatch(/\/api\/me$/);
    // 전체를 다시 불러오므로 넉넉히 기다린다.
    await expect(page).toHaveURL(/\/$/, { timeout: 10_000 });
    await expect(page.getByRole('link', { name: '처음 왔어요' })).toBeVisible();
  });

  test('문의하기는 메일 앱을 열고, 로그인 정보와 공지사항은 없다', async ({ page }) => {
    await page.goto('/my');
    const href = await page.getByRole('link', { name: '문의하기' }).getAttribute('href');
    const mail = new URL(href!);
    expect(mail.protocol).toBe('mailto:');
    expect(mail.pathname).toBe('mounsaju@gmail.com');
    expect(mail.searchParams.get('subject')).toBe('[모운] 문의');
    await expect(page.getByRole('link', { name: '로그인 정보' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: '공지사항' })).toHaveCount(0);
    for (const section of ['account', 'notices', 'inquiry']) {
      expect((await page.goto(`/my/${section}`))?.status()).toBe(404);
    }
  });

  test('약관 및 정책에서 전문을 보고, 뒤로 가면 목록을 거쳐 마이페이지로 돌아온다', async ({
    page,
  }) => {
    await page.goto('/my');
    await page.getByRole('link', { name: '약관 및 정책' }).click();
    await expect(page).toHaveURL(/\/my\/policy$/);
    for (const [title, path, section] of [
      ['이용약관', 'service', '제1조 (목적)'],
      ['개인정보 수집·이용 동의', 'privacy', '1. 수집하는 개인정보 항목'],
    ] as const) {
      await page.getByRole('link', { name: title }).click();
      await expect(page).toHaveURL(new RegExp(`/my/policy/${path}$`));
      await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible();
      await expect(page.getByRole('heading', { name: section })).toBeVisible();
      await expect(page.getByRole('button', { name: '동의하기' })).toHaveCount(0);
      await page.getByRole('button', { name: '뒤로 가기' }).click();
      await expect(page).toHaveURL(/\/my\/policy$/);
    }
    await page.getByRole('button', { name: '뒤로 가기' }).click();
    await expect(page).toHaveURL(/\/my$/);
  });

  test('목록에 없는 하위 경로는 404 다', async ({ page }) => {
    const response = await page.goto('/my/__proto__');
    expect(response?.status()).toBe(404);
  });
});
