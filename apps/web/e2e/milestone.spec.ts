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

test.describe('공유 시트', () => {
  async function openSheet(page: Page) {
    await seed(page, stackedCountCrossing(20));
    await stack(page);
    const dialog = milestone(page);
    await expect(dialog).toBeVisible();
    await dialog.click({ position: { x: 40, y: 400 } });
    await dialog.getByRole('button', { name: '공유하기' }).click();
    const sheet = page.getByRole('dialog', { name: '간절함을 공유해볼까요?' });
    await expect(sheet).toBeVisible();
    return sheet;
  }

  test('공유하기를 누르면 화면이 카드로 줄어들고, 카드와 전체 돌탑을 옆으로 밀어 고른다', async ({
    page,
  }) => {
    const sheet = await openSheet(page);
    await expect(sheet.getByText('카드 한 장으로 깔끔하게 보내요')).toBeVisible();
    // 단계 기준값으로 보여준다.
    await expect(sheet.getByText('20cm', { exact: true })).toBeVisible();

    const carousel = sheet.getByRole('group', { name: '공유할 이미지' });
    const box = (await carousel.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.75, box.y + 120);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.25, box.y + 120, { steps: 6 });
    await page.mouse.up();
    await expect(sheet.getByText(/돌 \d+개가 한 장에 다 담겨요/)).toBeVisible();
    await expect(sheet.getByText(/일째 · 20cm/)).toBeVisible();

    await sheet.getByRole('button', { name: '카드' }).click();
    await expect(sheet.getByText('카드 한 장으로 깔끔하게 보내요')).toBeVisible();
  });

  test('시트 바깥을 누르거나 Escape 를 누르면 달성 화면으로 돌아온다', async ({ page }) => {
    const sheet = await openSheet(page);
    await page.mouse.click(200, 60);
    await expect(sheet).toBeHidden();
    const dialog = milestone(page);
    await expect(dialog.getByRole('button', { name: '공유하기' })).toBeVisible();

    await dialog.getByRole('button', { name: '공유하기' }).click();
    await expect(sheet).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(dialog.getByRole('heading')).toHaveText(/20cm/);
    // 제목을 끌어내려도 닫는다. 조금만 끌면 제자리로 돌아온다.
    await dialog.getByRole('button', { name: '공유하기' }).click();
    const title = sheet.getByRole('heading', { name: '간절함을 공유해볼까요?' });
    const drag = async (distance: number) => {
      // 시트가 다 올라와 멈춘 뒤에 끈다.
      let last = NaN;
      await expect
        .poll(async () => {
          const y = (await title.boundingBox())!.y;
          const still = y === last;
          last = y;
          return still;
        })
        .toBe(true);
      const box = (await title.boundingBox())!;
      await page.mouse.move(box.x + 20, box.y + 10);
      await page.mouse.down();
      await page.mouse.move(box.x + 20, box.y + 10 + distance, { steps: 8 });
      await page.mouse.up();
    };
    await drag(30);
    await expect(sheet).toBeVisible();
    await drag(160);
    await expect(sheet).toBeHidden();
  });

  test('저장을 누르면 고른 이미지를 PNG 로 내려받고, 토스트를 띄운 뒤 시트를 그대로 둔다', async ({
    page,
  }) => {
    const sheet = await openSheet(page);
    const card = page.waitForEvent('download');
    await sheet.getByRole('button', { name: '저장' }).click();
    expect((await card).suggestedFilename()).toBe('moun-20cm-card.png');
    await expect(
      page.getByRole('status').filter({ hasText: '카드를 사진첩에 저장했어요' }),
    ).toBeVisible();

    await sheet.getByRole('button', { name: '전체 돌탑' }).click();
    const long = page.waitForEvent('download');
    await sheet.getByRole('button', { name: '저장' }).click();
    const file = await long;
    expect(file.suggestedFilename()).toBe('moun-20cm-long.png');
    const bytes = await (await file.createReadStream()).toArray();
    // PNG 서명
    expect(Buffer.concat(bytes).subarray(1, 4).toString()).toBe('PNG');
    await expect(
      page.getByRole('status').filter({ hasText: '긴 이미지를 사진첩에 저장했어요' }),
    ).toBeVisible();
    await expect(sheet).toBeVisible();
  });

  test('저장 말고 다른 채널을 누르면 지금 고른 이미지를 누른 효과가 살아 있는 채로 기기 공유 시트로 보낸다', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const calls: { name: string; type: string; size: number; active: boolean }[] = [];
      Object.assign(window, { __shares: calls });
      Object.assign(navigator, {
        canShare: (data: ShareData) => Boolean(data.files?.length),
        share: async (data: ShareData) => {
          const file = data.files![0]!;
          calls.push({
            name: file.name,
            type: file.type,
            size: file.size,
            active: navigator.userActivation?.isActive ?? true,
          });
          if (calls.length === 2) throw new DOMException('cancel', 'AbortError');
        },
      });
    });
    const sheet = await openSheet(page);
    const shares = () =>
      page.evaluate(() => (window as unknown as { __shares: unknown[] }).__shares);

    await sheet.getByRole('button', { name: '카카오톡' }).click();
    await expect.poll(shares).toHaveLength(1);
    // 취소해도 아무것도 띄우지 않는다.
    await sheet.getByRole('button', { name: '더보기' }).click();
    await expect.poll(shares).toHaveLength(2);

    await sheet.getByRole('button', { name: '전체 돌탑' }).click();
    await expect(sheet.getByText(/돌 \d+개가 한 장에 다 담겨요/)).toBeVisible();
    await sheet.getByRole('button', { name: 'X' }).click();
    await expect.poll(shares).toHaveLength(3);

    expect(await shares()).toEqual([
      expect.objectContaining({ name: 'moun-20cm-card.png', type: 'image/png', active: true }),
      expect.objectContaining({ name: 'moun-20cm-card.png', active: true }),
      expect.objectContaining({ name: 'moun-20cm-long.png', active: true }),
    ]);
    // 토스트(성공, 실패)를 띄우지 않는다.
    await expect(page.getByText(/저장했어요|공유해주세요|공유하지 못했어요/)).toHaveCount(0);
    await expect(sheet).toBeVisible();
  });

  test('파일 공유를 못 하는 브라우저에서는 채널을 눌러도 저장하고 알린다', async ({ page }) => {
    await page.addInitScript(() => {
      Object.assign(navigator, { share: undefined, canShare: undefined });
    });
    const sheet = await openSheet(page);
    const download = page.waitForEvent('download');
    await sheet.getByRole('button', { name: '메시지' }).click();
    expect((await download).suggestedFilename()).toBe('moun-20cm-card.png');
    await expect(
      page.getByRole('status').filter({ hasText: '바로 공유할 수 없어 카드를 저장했어요' }),
    ).toBeVisible();
    await expect(sheet).toBeVisible();
  });

  test('편집에서 내 돌 색 배경과 소원 숨기기를 고르고 [완료]를 누르면 시트와 저장 이미지에 반영된다', async ({
    page,
  }) => {
    const sheet = await openSheet(page);
    await sheet.getByRole('button', { name: '편집' }).click();
    const editor = page.getByRole('dialog', { name: '공유 이미지 편집' });
    await expect(editor).toBeVisible();
    await expect(editor.getByRole('radio', { name: '기본 배경' })).toBeChecked();

    await editor.getByRole('radio', { name: '내 돌 색 배경' }).click();
    await editor.getByRole('switch', { name: '소원 보여주기' }).click();
    await expect(editor.getByText(/올해 안에/)).toHaveCount(0);
    await editor.getByRole('button', { name: '완료' }).click();
    await expect(editor).toBeHidden();
    await expect(sheet.getByText(/올해 안에/)).toHaveCount(0);

    const download = page.waitForEvent('download');
    await sheet.getByRole('button', { name: '저장' }).click();
    const file = await download;
    const png = Buffer.concat(await (await file.createReadStream()).toArray());
    // 내 돌 색 배경은 흰 바탕에 흰색 90% 를 덮어 밝다. (카드 가운데 왼쪽, 글자 없는 자리)
    const brightness = await page.evaluate(
      async (data) => {
        const image = await createImageBitmap(new Blob([new Uint8Array(data)]));
        const canvas = new OffscreenCanvas(image.width, image.height);
        const context = canvas.getContext('2d')!;
        context.drawImage(image, 0, 0);
        const [r, g, b] = context.getImageData(image.width * 0.2, image.height * 0.55, 1, 1).data;
        return (r! + g! + b!) / 3;
      },
      [...png],
    );
    expect(brightness).toBeGreaterThan(220);

    // 닫으면 달성 화면이 흐려지며 편집한 카드와 바뀐다.
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(milestone(page).getByRole('button', { name: '공유하기' })).toBeVisible();
  });

  test('바꾼 내용이 있는데 뒤로 가면 그만할지 묻고, 그만하면 버린다', async ({ page }) => {
    const sheet = await openSheet(page);
    await sheet.getByRole('button', { name: '편집' }).click();
    const editor = page.getByRole('dialog', { name: '공유 이미지 편집' });
    // 바꾼 내용이 없으면 바로 돌아간다.
    await editor.getByRole('button', { name: '뒤로 가기' }).click();
    await expect(editor).toBeHidden();

    await sheet.getByRole('button', { name: '편집' }).click();
    await editor.getByRole('radio', { name: /흰색 배경|검정 배경/ }).click();
    await editor.getByRole('button', { name: '뒤로 가기' }).click();
    const confirm = page.getByRole('alertdialog', { name: '편집을 그만할까요?' });
    await expect(confirm).toContainText('바꾼 내용은 저장되지 않아요.');
    await confirm.getByRole('button', { name: '계속 편집' }).click();
    await expect(confirm).toBeHidden();
    await expect(editor.getByRole('radio', { name: /흰색 배경|검정 배경/ })).toBeChecked();

    await editor.getByRole('button', { name: '뒤로 가기' }).click();
    await confirm.getByRole('button', { name: '그만하기' }).click();
    await expect(editor).toBeHidden();
    await expect(sheet).toBeVisible();
    await sheet.getByRole('button', { name: '편집' }).click();
    await expect(editor.getByRole('radio', { name: '기본 배경' })).toBeChecked();
  });

  test('기기 뒤로 가기도 편집 화면의 뒤로 가기와 같다', async ({ page }) => {
    const sheet = await openSheet(page);
    const url = page.url();
    const editor = page.getByRole('dialog', { name: '공유 이미지 편집' });
    await sheet.getByRole('button', { name: '편집' }).click();
    await expect(editor).toBeVisible();
    await page.goBack();
    await expect(editor).toBeHidden();
    await expect(sheet).toBeVisible();

    await sheet.getByRole('button', { name: '편집' }).click();
    await editor.getByRole('radio', { name: /흰색 배경|검정 배경/ }).click();
    await page.goBack();
    const confirm = page.getByRole('alertdialog', { name: '편집을 그만할까요?' });
    await confirm.getByRole('button', { name: '그만하기' }).click();
    await expect(editor).toBeHidden();
    await expect(sheet).toBeVisible();
    // 홈에서 떠나지 않는다.
    expect(page.url()).toBe(url);
  });
});
