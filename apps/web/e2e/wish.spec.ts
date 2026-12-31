import { expect, test } from '@playwright/test';

test.describe('소원 입력', () => {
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

  test('추천은 입력칸을 채우고, 고쳐 쓴 소원을 Enter 로 넘긴다', async ({ page }) => {
    await page.goto('/towers/new?reading=reading-1');
    const input = page.getByRole('textbox', { name: '소원' });
    const pill = page.getByRole('button', { name: '3월 전에 서류 합격 3곳 받기' });
    await pill.click();
    await expect(pill).toHaveAttribute('aria-pressed', 'true');
    await expect(input).toHaveValue('3월 전에 서류 합격 3곳 받기');
    await expect(input).toBeFocused();

    // 18자를 넘겨도 입력은 막지 않고, 에러로 알리며 넘어가지 않는다.
    await input.fill('🍀'.repeat(25));
    await expect(pill).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByText('25/18')).toBeVisible();
    await expect(page.getByText('소원은 18자까지 쓸 수 있어요')).toBeVisible();
    await input.press('Enter');
    await expect(page).toHaveURL(/\/towers\/new\?reading=reading-1$/);

    await input.fill('자격증 하나 따기');
    await input.press('Enter');
    await expect(page).toHaveURL(/\/towers\/new\/complete$/);
  });

  test('소원을 저장하지 못하면 입력 화면으로 돌아와 알리고, 쓴 소원으로 다시 시도한다', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const fetch = window.fetch.bind(window);
      window.fetch = (input, init) =>
        input === '/api/me/onboarding'
          ? Promise.resolve(Response.json({ code: 'ERROR' }, { status: 500 }))
          : fetch(input, init);
    });
    await page.goto('/towers/new?reading=reading-1');
    const input = page.getByRole('textbox', { name: '소원' });
    const failure = page.getByText('소원을 저장하지 못했어요. 다시 시도해주세요');
    await input.fill('자격증 하나 따기');
    await input.press('Enter');
    await expect(failure).toBeVisible();
    await expect(page).toHaveURL(/\/towers\/new$/);
    await expect(input).toHaveValue('자격증 하나 따기');

    // 다시 시도해도 실패하면 지난 실패가 아니라 새 실패를 한 번 더 알린다.
    await expect(failure).toBeHidden({ timeout: 5_000 });
    await input.press('Enter');
    await expect(failure).toBeVisible();
    await expect(input).toHaveValue('자격증 하나 따기');
  });

  test('분석이 없거나 끝나지 않았으면 안내하고, 추천을 못 불러와도 직접 쓸 수 있다', async ({
    page,
  }) => {
    await page.goto('/towers/new?reading=reading-failed');
    await expect(page.getByText('사주 분석이 끝나지 않았어요')).toBeVisible();
    await page.goto('/towers/new?reading=reading-unknown');
    await expect(
      page.getByRole('button', { name: '추천 소원을 불러오지 못했어요. 탭해서 다시 시도' }),
    ).toBeVisible();
    await expect(page.getByRole('textbox', { name: '소원' })).toBeEditable();
    await page.goto('/towers/new');
    await expect(page.getByText('사주 분석이 필요해요')).toBeVisible();
    await page.goto('/towers/new?reading=reading-1&reading=reading-failed');
    await expect(page.getByText('사주 분석이 필요해요')).toBeVisible();
  });

  test('소원을 확인하고 주춧돌을 받은 뒤 스스로 홈으로 간다', async ({ page }) => {
    await page.addInitScript(() => {
      const foundation = {
        id: 1,
        wishId: 1,
        type: 'FOUNDATION',
        status: 'RECEIVED',
        element: 'WOOD',
        stoneDate: '2026-12-25',
      };
      const placed = { ...foundation, status: 'STACKED' };
      const responses: Record<string, unknown> = {
        '/api/me/onboarding': { hasSajuProfile: true, hasActiveWish: false },
        '/api/wishes': { foundationStone: foundation },
        '/api/stones/1/stack': placed,
        '/api/fortunes/today': { headline: '준비한 만큼 돌아오는 날' },
        '/api/home': {
          wish: { id: 1, content: '자격증 하나 따기', startedOn: '2026-12-25', dayCount: 1 },
          dailyMission: { id: 5, name: '미션', missionDate: '2026-12-25', status: 'ASSIGNED' },
          stackedStones: [placed],
          receivedStones: [],
          stackedStoneCount: 1,
        },
      };
      const fetch = window.fetch.bind(window);
      window.fetch = (input, init) => {
        const data = typeof input === 'string' ? responses[input] : undefined;
        return data ? Promise.resolve(Response.json({ status: 200, data })) : fetch(input, init);
      };
    });
    await page.goto('/towers/new?reading=reading-1');
    const input = page.getByRole('textbox', { name: '소원' });
    await input.fill('자격증 하나 따기');
    await input.press('Enter');
    await expect(page.getByRole('heading', { name: '자격증 하나 따기' })).toBeVisible();
    await expect(page.getByText('꼭 이루어질 수 있게 모운이 도울게요')).toBeVisible();
    await expect(page.getByRole('heading', { name: '木 · 새싹의 기운' })).toBeVisible({
      timeout: 8_000,
    });
    await expect(page).toHaveURL(/\/home$/, { timeout: 8_000 });
    await expect(page.getByRole('img', { name: '1번째 돌' })).toBeVisible();
  });
});
