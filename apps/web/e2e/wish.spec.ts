import { expect, type Page, test } from '@playwright/test';

/** 소원 선택 화면에서 추천 소원을 골라 알림 안내로 간다 */
async function chooseRecommendedWish(page: Page, text: string) {
  await page.getByRole('radio', { name: text }).check();
  await page.getByRole('button', { name: '소원 빌러가기' }).click();
  await expect(page).toHaveURL(/\/towers\/new\/notify\?reading=reading-1$/);
}

test.describe('돌탑 소개 → 소원 선택 → 알림 안내', () => {
  test('소개는 스스로 넘어가지 않고, 화면을 누르면 소원 선택으로 간다', async ({ page }) => {
    await page.clock.install();
    await page.goto('/towers/new?reading=reading-1');
    // 소개 조작부가 붙은 뒤에 시간을 보낸다.
    await expect(page.getByRole('link', { name: /소원 고르러 가기/ })).toBeAttached();
    await page.clock.fastForward(5_000);
    await expect(page).toHaveURL(/\/towers\/new\?reading=reading-1$/);
    // 화면 위쪽 빈 곳을 눌러도 넘어간다.
    await page.locator('main').click({ position: { x: 80, y: 20 }, force: true });
    await expect(page).toHaveURL(/\/towers\/new\/wish\?reading=reading-1$/);
  });

  test('결과에서 돌탑으로 갔다가 돌아오면 마지막 장을 이어서 볼 수 있다', async ({ page }) => {
    await page.goto('/saju/reading-1');
    const invitation = page.getByRole('region', { name: '이제, 소원을 빌 차례예요' });
    const finalDot = page.locator('[data-section-dot="6"]');
    await invitation.scrollIntoViewIfNeeded();
    await expect(finalDot).toHaveAttribute('data-active');
    await invitation.getByRole('link', { name: '소원 빌러 가기' }).click();
    await expect(page).toHaveURL(/\/towers\/new\?reading=reading-1$/);

    await page.goBack();
    await expect(page).toHaveURL(/\/saju\/reading-1$/);
    await expect(finalDot).toHaveAttribute('data-active');
  });

  test('추천 소원을 골라 알림 안내로 가고, 돌아와도 선택이 남아 있다', async ({ page }) => {
    const requestedPaths = new Set<string>();
    page.on('request', (request) => requestedPaths.add(new URL(request.url()).pathname));
    await page.goto('/towers/new/wish?reading=reading-1');
    await expect(page.getByRole('button', { name: '소원 빌러가기' })).toBeDisabled();
    expect([...requestedPaths].filter((path) => path.startsWith('/api/v1/saju-readings/'))).toEqual(
      ['/api/v1/saju-readings/reading-1/wish-suggestions'],
    );
    await page.getByRole('radio', { name: '상반기 안에 원하는 회사 합격하기' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: '3월 전에 서류 합격 3곳 받기' })).toBeChecked();
    await chooseRecommendedWish(page, '3월 전에 서류 합격 3곳 받기');
    await page.goBack();
    await expect(page.getByRole('radio', { name: '3월 전에 서류 합격 3곳 받기' })).toBeChecked();
  });

  test('추천을 고른 뒤 직접 입력하면 직접 입력한 소원이 이긴다', async ({ page }) => {
    await page.goto('/towers/new/wish?reading=reading-1');
    await page.getByRole('radio', { name: '3월 전에 서류 합격 3곳 받기' }).check();
    await page.getByRole('link', { name: '직접 입력하기' }).click();
    await expect(page).toHaveURL(/\/towers\/new\/wish\/custom\?reading=reading-1$/);

    const submit = page.getByRole('button', { name: '소원 빌러가기' });
    await expect(submit).toBeDisabled();
    const input = page.getByRole('textbox', { name: '소원' });
    // 20자를 넘겨도 입력은 막지 않고, 에러로 알리며 다음으로 갈 수 없다.
    await input.fill('🍀'.repeat(25));
    await expect(input).toHaveValue('🍀'.repeat(25));
    await expect(page.getByText('25/20')).toBeVisible();
    await expect(page.getByText('소원은 20자까지 쓸 수 있어요')).toBeVisible();
    await expect(submit).toBeDisabled();
    await page.getByRole('button', { name: '자격증 하나 따기' }).click();
    await expect(input).toHaveValue('자격증 하나 따기');
    await submit.click();
    await expect(page).toHaveURL(/\/towers\/new\/notify\?reading=reading-1$/);

    // 알림 → 직접 입력 → 소원 선택으로 돌아오면, 이전 추천이 아니라 직접 입력한 소원이 선택돼 있다.
    await page.goBack();
    await page.goBack();
    await expect(
      page.getByRole('radio', { name: '3월 전에 서류 합격 3곳 받기' }),
    ).not.toBeChecked();
    await expect(page.getByRole('link', { name: /자격증 하나 따기/ })).toHaveAttribute(
      'aria-current',
      'true',
    );
    await page.getByRole('button', { name: '소원 빌러가기' }).click();
    await expect(page).toHaveURL(/\/towers\/new\/notify\?reading=reading-1$/);
  });

  test('알림 선택은 새로고침해도 남고, 카카오 로그인 완료 후 새로고침해도 완료 상태가 남는다', async ({
    page,
  }) => {
    await page.goto('/towers/new/wish?reading=reading-1');
    await chooseRecommendedWish(page, '3월 전에 서류 합격 3곳 받기');
    const evening = page.getByRole('switch', { name: '저녁 기록' });
    await expect(evening).toHaveAttribute('aria-checked', 'true');
    await evening.click();
    await page.reload();
    await expect(page.getByRole('switch', { name: '저녁 기록' })).toHaveAttribute(
      'aria-checked',
      'false',
    );

    await page.route('https://kauth.kakao.com/oauth/authorize?**', async (route) => {
      const params = new URL(route.request().url()).searchParams;
      const callback = new URL(params.get('redirect_uri')!);
      callback.searchParams.set('state', params.get('state')!);
      callback.searchParams.set('code', 'demo-code');
      await route.fulfill({ status: 302, headers: { location: callback.href } });
    });
    await page.route('**/auth/login', (route) =>
      route.fulfill({
        json: { data: { accessToken: 'demo-access', refreshToken: 'demo-refresh' } },
      }),
    );
    await page.route('**/me/onboarding', (route) =>
      route.fulfill({ json: { data: { hasSajuProfile: true, hasActiveWish: true } } }),
    );
    await page.getByRole('button', { name: '카카오로 시작하기' }).click();
    await expect(page.getByText('로그인이 완료되었어요.')).toBeVisible();
    await page.reload();
    await expect(page.getByText('로그인이 완료되었어요.')).toBeVisible();
    await expect(page).toHaveURL(/\/towers\/new\/complete$/);
  });

  test('소원 없이 알림 안내에 들어오거나 분석 없이 소원 선택에 들어오면 안내한다', async ({
    page,
  }) => {
    await page.goto('/towers/new/notify');
    await expect(page.getByText('소원을 먼저 골라 주세요')).toBeVisible();
    // 다른 분석에서 고른 소원으로는 진행할 수 없다.
    await page.goto('/towers/new/wish?reading=reading-1');
    await chooseRecommendedWish(page, '3월 전에 서류 합격 3곳 받기');
    await page.goto('/towers/new/notify?reading=reading-other');
    await expect(page.getByText('소원을 먼저 골라 주세요')).toBeVisible();
    await page.goto('/towers/new/wish?reading=reading-failed');
    await expect(page.getByText('사주 분석이 끝나지 않았어요')).toBeVisible();
    await page.goto('/towers/new/wish/custom?reading=reading-failed');
    await expect(page.getByText('사주 분석이 끝나지 않았어요')).toBeVisible();
    await page.goto('/towers/new/wish');
    await expect(page.getByText('사주 분석이 필요해요')).toBeVisible();
  });

  test('URL에 분석 ID가 없을 때만 초안의 분석을 사용한다', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('flow-draft', JSON.stringify({ readingId: 'reading-1' }));
    });
    await page.goto('/towers/new/wish');
    await expect(page.getByRole('radio').first()).toBeVisible();

    await page.goto('/towers/new/wish?reading=reading-1&reading=reading-failed');
    await expect(page.getByText('사주 분석이 필요해요')).toBeVisible();
  });
});

for (const failure of ['카카오 로그인 취소', '로그인 API 실패'] as const) {
  test(`${failure} 후 선택한 소원의 로그인 안내에서 재시도할 수 있다`, async ({ page }) => {
    await page.goto('/towers/new/wish?reading=reading-1');
    await chooseRecommendedWish(page, '3월 전에 서류 합격 3곳 받기');
    await page.route('https://kauth.kakao.com/oauth/authorize?**', async (route) => {
      const params = new URL(route.request().url()).searchParams;
      const callback = new URL(params.get('redirect_uri')!);
      callback.searchParams.set('state', params.get('state')!);
      if (failure === '카카오 로그인 취소') callback.searchParams.set('error', 'access_denied');
      else callback.searchParams.set('code', 'test-code');
      await route.fulfill({ status: 302, headers: { location: callback.href } });
    });
    await page.route('**/auth/login', (route) => route.fulfill({ status: 503 }));
    const login = page.getByRole('button', { name: '카카오로 시작하기' });
    await login.click();
    await page.getByRole('link', { name: '돌아가서 다시 시도하기' }).click();
    await expect(page).toHaveURL(/\/towers\/new\/notify\?reading=reading-1$/);
    await expect(login).toBeVisible();
  });
}

test('온보딩 조회 실패 시 선택한 소원의 로그인 안내로 돌아간다', async ({ page }) => {
  await page.goto('/towers/new/wish?reading=reading-1');
  await chooseRecommendedWish(page, '3월 전에 서류 합격 3곳 받기');
  await page.evaluate(() =>
    sessionStorage.setItem(
      'kakao-oauth-state',
      JSON.stringify({ state: 'test-state', reading: 'reading-1', createdAt: Date.now() }),
    ),
  );
  await page.route('**/auth/login', (route) =>
    route.fulfill({ json: { data: { accessToken: 'demo-access', refreshToken: 'demo-refresh' } } }),
  );
  await page.route('**/me/onboarding', (route) => route.fulfill({ status: 503 }));
  await page.goto('/towers/new/complete?state=test-state&code=test-code');
  await expect(page).toHaveURL(/\/towers\/new\/notify\?reading=reading-1$/);
  await expect(page.getByRole('button', { name: '카카오로 시작하기' })).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem('auth-tokens'))).toBeNull();
});

test('일반 완료 페이지 진입은 주춧돌 생성 화면을 표시한다', async ({ page }) => {
  await page.goto('/towers/new/complete');
  await expect(page.getByText('주춧돌 생성')).toBeVisible();
});
