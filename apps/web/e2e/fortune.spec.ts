import { expect, test } from '@playwright/test';

test('운세 상세에 바로 들어와도 본문과 공유 버튼이 보인다', async ({ page }) => {
  await page.goto('/fortune/today');
  await expect(page.getByRole('heading', { name: '준비한 만큼 돌아오는 날' })).toBeVisible();
  await expect(page.getByRole('button', { name: '오늘의 운세 공유' })).toBeVisible();
});
