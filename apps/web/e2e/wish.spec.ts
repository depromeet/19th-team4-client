import { expect, type Page, test } from '@playwright/test';

/** 소원 선택 화면에서 추천 소원을 골라 알림 안내로 간다 */
async function chooseRecommendedWish(page: Page, text: string) {
  await page.getByRole('radio', { name: text }).check();
  await page.getByRole('button', { name: '다음' }).click();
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
    await page.getByRole('button', { name: '내 사주 풀이 보기' }).click();
    await page.getByRole('button', { name: '한눈에 보기' }).click();
    await page
      .getByRole('navigation', { name: '목차' })
      .getByRole('button', { name: '소원' })
      .click();
    // 돌이 다 쌓여 멈출 때까지 기다린다.
    const topStone = page.locator('[data-stone="neededNext"]');
    const stoneTop = async () => Math.round((await topStone.boundingBox())!.y);
    let stacked = NaN;
    await expect(async () => {
      const before = stacked;
      stacked = await stoneTop();
      expect(stacked).toBe(before);
      await expect(topStone).toBeVisible({ timeout: 1 });
    }).toPass({ intervals: [500] });
    await page.getByRole('link', { name: '내 돌탑 쌓으러 가기' }).click();
    await expect(page).toHaveURL(/\/towers\/new\?reading=reading-1$/);

    await page.goBack();
    await expect(page).toHaveURL(/\/saju\/reading-1$/);
    // 쌓인 돌이 다시 떨어지지 않는다.
    await expect(topStone).toBeVisible();
    expect(Math.abs((await stoneTop()) - stacked)).toBeLessThanOrEqual(1);
    await expect(page.getByRole('status').filter({ hasText: '13장 중' })).toContainText('13번째');
    await expect(page.getByRole('link', { name: '내 돌탑 쌓으러 가기' })).toBeVisible();
  });

  test('추천 소원을 골라 알림 안내로 가고, 돌아와도 선택이 남아 있다', async ({ page }) => {
    const requestedPaths = new Set<string>();
    page.on('request', (request) => requestedPaths.add(new URL(request.url()).pathname));
    await page.goto('/towers/new/wish?reading=reading-1');
    await expect(page.getByRole('button', { name: '다음' })).toBeDisabled();
    expect([...requestedPaths].filter((path) => path.startsWith('/api/saju/analyses/'))).toEqual([
      '/api/saju/analyses/reading-1/wish-suggestions',
    ]);
    await page.getByRole('radio', { name: '상반기 안에 최종 합격하기' }).focus();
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

    const submit = page.getByRole('button', { name: '다음' });
    await expect(submit).toBeDisabled();
    const input = page.getByRole('textbox', { name: '소원' });
    // 18자를 넘겨도 입력은 막지 않고, 에러로 알리며 다음으로 갈 수 없다.
    await input.fill('🍀'.repeat(25));
    await expect(input).toHaveValue('🍀'.repeat(25));
    await expect(page.getByText('25/18')).toBeVisible();
    await expect(page.getByText('소원은 18자까지 쓸 수 있어요')).toBeVisible();
    await expect(submit).toBeDisabled();
    await input.fill('자격증 하나 따기');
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
    await page.getByRole('button', { name: '다음' }).click();
    await expect(page).toHaveURL(/\/towers\/new\/notify\?reading=reading-1$/);
  });

  test('알림 선택을 유지하고 로그인한 사용자는 재인증 없이 주춧돌 화면으로 이동한다', async ({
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

    await expect(page.getByRole('button', { name: '카카오로 시작하기' })).toBeVisible();
    // 로그인은 쿠키로 하므로, 다시 열 때 온보딩 상태 조회가 성공하도록 응답을 바꾼다.
    await page.addInitScript(() => {
      const fetch = window.fetch.bind(window);
      window.fetch = (input, init) =>
        input === '/api/me/onboarding'
          ? Promise.resolve(
              Response.json({ status: 200, data: { hasSajuProfile: true, hasActiveWish: false } }),
            )
          : fetch(input, init);
    });
    await page.reload();
    await page.getByRole('link', { name: '계속하기' }).click();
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
    // 추천을 못 불러와도 직접 입력은 할 수 있다.
    await page.goto('/towers/new/wish?reading=reading-unknown');
    await expect(
      page.getByRole('button', { name: '추천 소원을 불러오지 못했어요. 탭해서 다시 시도' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: '직접 입력하기' })).toBeVisible();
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
