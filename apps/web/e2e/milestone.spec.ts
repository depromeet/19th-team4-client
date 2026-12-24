import { expect, type Page, test } from '@playwright/test';

import { stoneHeightMm, towerHeightMm } from '../src/shared/utils/tower-height';

const RECEIVED_ID = 101;

/** 받은 돌(101)을 올리면 처음으로 cm 를 넘도록 쌓인 돌 개수를 고른다. */
function stackedCountCrossing(cm: number) {
  for (let count = 1; count < 400; count++) {
    const before = towerHeightMm(Array.from({ length: count }, (_, i) => ({ id: i + 1 })));
    if (before < cm * 10 && before + stoneHeightMm({ id: RECEIVED_ID }) >= cm * 10) return count;
  }
  throw new Error(`no tower crosses ${cm}cm`);
}

/** MSW 목 상태를 돌 count 개 + 받은 돌 하나로 바꾼다. */
async function seed(page: Page, count: number) {
  await page.goto('/home');
  await expect(page.getByText('올해 안에 취뽀하기')).toBeVisible();
  await page.evaluate(
    ({ count, received }) => {
      const key = 'mock-api-state-v5';
      const state = JSON.parse(sessionStorage.getItem(key)!);
      const stone = (id: number) => ({
        id,
        wishId: 1,
        type: id === 1 ? 'FOUNDATION' : 'MISSION',
        status: 'STACKED',
        element: 'WOOD',
        assetNo: id === 1 ? null : (id % 10) + 1,
        assetUrl: null,
        stoneDate: state.todayMission.missionDate,
      });
      state.stackedStones = Array.from({ length: count }, (_, i) => stone(i + 1));
      state.todayMission.status = 'COMPLETED';
      state.receivedStone = { ...stone(received), status: 'RECEIVED', dailyMissionId: 1 };
      sessionStorage.setItem(key, JSON.stringify(state));
    },
    { count, received: RECEIVED_ID },
  );
}

async function stack(page: Page) {
  await page.goto(`/towers/1/lift?stone=${RECEIVED_ID}`);
  await page.getByRole('button', { name: '돌을 끌어 올려 쌓기' }).press('Enter');
  await expect(page).toHaveURL(/\/home\?stacked=1$/);
}

const milestone = (page: Page) => page.getByRole('dialog', { name: /일째/ });

test('돌을 쌓아 20cm 를 넘으면 홈 위에 달성 화면을 한 번만 띄운다', async ({ page }) => {
  await seed(page, stackedCountCrossing(20));
  await stack(page);

  const dialog = milestone(page);
  await expect(dialog).toBeVisible();
  // 돌탑을 처음부터 다시 쌓아 기준값에서 멈춘다.
  await expect(dialog.getByRole('heading')).toHaveText(/일째\s*0cm/);
  await expect(dialog.getByRole('heading')).toHaveText(/일째\s*20cm\s*텀블러 높이만큼\s*쌓았어요/, {
    timeout: 10_000,
  });
  await expect(dialog.getByText(/올해 안에\s*취뽀하기/)).toBeVisible();
  await expect(dialog).toBeFocused();

  await dialog.getByRole('button', { name: '닫기' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText('내일의 개운법')).toBeVisible();

  await page.reload();
  await expect(page.getByText('내일의 개운법')).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(milestone(page)).toBeHidden();
});

test('단계를 넘지 않으면 띄우지 않는다', async ({ page }) => {
  await seed(page, stackedCountCrossing(20) - 2);
  await stack(page);
  await expect(page.getByText('내일의 개운법')).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(milestone(page)).toBeHidden();
});

test('320×568 에서도 소원과 돌탑이 숫자와 겹치지 않는다', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await seed(page, stackedCountCrossing(500));
  await stack(page);
  const dialog = milestone(page);
  await dialog.click();
  const heading = await dialog.getByRole('heading').boundingBox();
  const wish = await dialog.getByText(/올해 안에/).boundingBox();
  expect(heading!.y + heading!.height).toBeLessThan(wish!.y);
  await expect(dialog.getByRole('heading')).toHaveText(/5m\s*기린 키만큼/);
});

test('재생 중에 화면을 누르면 문구와 버튼이 다 나온 장면으로 건너뛰고, 닫기 전에는 누를 수 없다', async ({
  page,
}) => {
  await seed(page, stackedCountCrossing(50));
  await stack(page);
  const dialog = milestone(page);
  await expect(dialog).toBeVisible();
  const close = dialog.getByRole('button', { name: '닫기' });
  await expect(close.locator('..')).toHaveCSS('pointer-events', 'none');

  await dialog.click({ position: { x: 40, y: 400 } });
  await expect(dialog.getByRole('heading')).toHaveText(/50cm\s*여행 가방 높이만큼/);
  await expect(close.locator('..')).toHaveCSS('opacity', '1');
  await close.click();
  await expect(dialog).toBeHidden();
});

test('동작 줄이기에서는 움직임 없이 마지막 장면을 바로 보여준다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await seed(page, stackedCountCrossing(100));
  await stack(page);
  const dialog = milestone(page);
  await expect(dialog.getByRole('heading')).toHaveText(/1m\s*기타 높이만큼/);
  await expect(dialog.getByRole('button', { name: '닫기' }).locator('..')).toHaveCSS(
    'opacity',
    '1',
  );
});
