import { expect, type Page, test } from '@playwright/test';

const recordRequest = (page: Page) =>
  page.waitForRequest((req) => req.method() === 'POST' && req.url().endsWith('/records'));

test.describe('개운 미션 상세 → 실천 기록', () => {
  test('다시 뽑기는 확인한 뒤에 새 미션으로 바뀌고, 횟수를 다 쓰면 더 뽑을 수 없다', async ({
    page,
  }) => {
    await page.goto('/missions/mission-1');
    await expect(page.getByRole('heading', { name: /책상 위에 초록색 물건/ })).toBeVisible();
    await expect(page.getByText('오늘 다시 뽑기 1회 남았어요')).toBeVisible();

    await page.getByRole('button', { name: '미션 다시 뽑기' }).click();
    const dialog = page.getByRole('alertdialog', { name: '개운법을 다시 뽑을까요?' });
    await dialog.getByRole('button', { name: '취소' }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/missions\/mission-1$/);

    await page.getByRole('button', { name: '미션 다시 뽑기' }).click();
    await dialog.getByRole('button', { name: '다시 뽑기' }).click();
    await expect(page).toHaveURL(/\/missions\/mission-reroll-\d+$/);
    await expect(page.getByRole('heading', { name: /빨간 펜으로/ })).toBeVisible();
    await expect(page.getByText('火 채우기 · 1분 · 오후 추천')).toBeVisible();
    await expect(page.getByText('오늘 다시 뽑기를 모두 사용했어요')).toBeVisible();
    await expect(page.getByRole('button', { name: '미션 다시 뽑기' })).toBeDisabled();
  });

  test('실천했어요를 누르면 기록 화면으로 가고, 뒤로 가기와 닫기로 미션에 돌아온다', async ({
    page,
  }) => {
    await page.goto('/missions/mission-1');
    await page.getByRole('button', { name: '실천했어요' }).click();
    await expect(page).toHaveURL(/\/missions\/mission-1\/record$/);
    await expect(page.getByRole('heading', { name: '오늘의 실천을 남겨볼까요?' })).toBeVisible();

    await page.getByRole('button', { name: '뒤로 가기' }).click();
    await expect(page).toHaveURL(/\/missions\/mission-1$/);

    await page.goto('/missions/mission-1/record');
    await page.getByRole('button', { name: '기록 그만두기' }).click();
    await expect(page).toHaveURL(/\/missions\/mission-1$/);
  });

  test('한 줄 기록과 함께 돌을 받으면 돌 끌어 올리기로 가고, 돌아오면 실천을 마친 상태다', async ({
    page,
  }) => {
    await page.goto('/missions/mission-1');
    await page.getByRole('button', { name: '실천했어요' }).click();
    const submit = page.getByRole('button', { name: '기록하고 행운돌 받기' });
    await expect(submit).toBeDisabled();

    // 50자를 넘겨도 입력은 막지 않고, 에러로 알리며 기록할 수 없다.
    const memo = page.getByRole('textbox', { name: '오늘의 실천을 남겨볼까요?' });
    await memo.fill('가'.repeat(60));
    await expect(memo).toHaveValue('가'.repeat(60));
    await expect(page.getByText('60/50')).toBeVisible();
    await expect(page.getByText('기록은 50자까지 쓸 수 있어요')).toBeVisible();
    await expect(submit).toBeDisabled();

    await memo.fill('  초록 펜 올려두고 미뤄둔 지원서 하나 냄  ');
    const request = recordRequest(page);
    await submit.click();
    expect((await request).postDataJSON()).toEqual({
      memo: '초록 펜 올려두고 미뤄둔 지원서 하나 냄',
    });

    await expect(page).toHaveURL(/\/towers\/tower-1\/lift\?stone=stone-mission-1$/);
    // 기록 화면은 돌 끌어 올리기로 바뀌었으므로 한 번 뒤로 가면 미션이다.
    await page.goBack();
    await expect(page).toHaveURL(/\/missions\/mission-1$/);
    await expect(page.getByRole('button', { name: '오늘의 실천을 마쳤어요' })).toBeDisabled();
    await expect(page.getByRole('button', { name: '미션 다시 뽑기' })).toHaveCount(0);
    // 캐시뿐 아니라 저장된 상태도 완료다.
    await page.reload();
    await expect(page.getByRole('button', { name: '오늘의 실천을 마쳤어요' })).toBeDisabled();
  });

  test('기록 없이도 돌을 받을 수 있다', async ({ page }) => {
    await page.goto('/missions/mission-1/record');
    const request = recordRequest(page);
    await page.getByRole('button', { name: '기록 안하기' }).click();
    expect((await request).postDataJSON()).toEqual({ memo: null });
    await expect(page).toHaveURL(/\/towers\/tower-1\/lift\?stone=stone-mission-1$/);
  });

  test('저장 중에 기록 화면을 떠나면 기록만 남고 화면은 이동하지 않는다', async ({ page }) => {
    await page.addInitScript(() => {
      const finishRecord = new Promise<void>((resolve) => {
        window.addEventListener('finish-record', () => resolve(), { once: true });
      });
      const fetch = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        const response = await fetch(input, init);
        if (typeof input === 'string' && input.endsWith('/records') && init?.method === 'POST') {
          await finishRecord;
        }
        return response;
      };
    });
    await page.goto('/missions/mission-1');
    await page.getByRole('button', { name: '실천했어요' }).click();
    const request = recordRequest(page);
    await page.getByRole('button', { name: '기록 안하기' }).click();
    await request;
    await page.getByRole('button', { name: '기록 그만두기' }).click();
    await expect(page).toHaveURL(/\/missions\/mission-1$/);

    await page.evaluate(() => window.dispatchEvent(new Event('finish-record')));
    await expect(page.getByRole('button', { name: '오늘의 실천을 마쳤어요' })).toBeDisabled();
    await expect(page).toHaveURL(/\/missions\/mission-1$/);
  });

  test('이모지는 한 글자로 세고 그대로 기록된다', async ({ page }) => {
    await page.goto('/missions/mission-1/record');
    const memo = page.getByRole('textbox', { name: '오늘의 실천을 남겨볼까요?' });
    await memo.fill('🍀'.repeat(50));
    await expect(page.getByText('50/50')).toBeVisible();
    const request = recordRequest(page);
    await page.getByRole('button', { name: '기록하고 행운돌 받기' }).click();
    expect((await request).postDataJSON()).toEqual({ memo: '🍀'.repeat(50) });
    await expect(page).toHaveURL(/\/towers\/tower-1\/lift/);
  });

  test('없는 미션은 오류를 알리고, 뒤로 가기는 남아 있다', async ({ page }) => {
    await page.goto('/missions/mission-unknown');
    await expect(page.getByRole('alert').filter({ hasText: '불러오지 못했어요' })).toContainText(
      '미션을 찾을 수 없어요.',
    );
    await expect(page.getByRole('button', { name: '뒤로 가기' })).toBeVisible();
  });
});
