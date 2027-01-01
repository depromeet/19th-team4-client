import { expect, type Page, test } from '@playwright/test';

import { signIn } from './session';

const save = (page: Page) => page.getByRole('button', { name: '저장', exact: true });

async function openEdit(page: Page) {
  await page.goto('/my');
  await page.getByRole('link', { name: '사주 정보 수정' }).last().click();
  await expect(page).toHaveURL(/\/my\/profile$/);
  await expect(page.getByLabel('이름')).toHaveValue('하늘');
}

test.describe('사주 정보 수정', () => {
  test.beforeEach(signIn);

  test('개인 정보만 묻고, 키패드로 바꾼 생년월일을 확인받아 저장한 뒤 마이페이지에서 알린다', async ({
    page,
  }) => {
    await openEdit(page);
    await expect(page.getByLabel('생년월일')).toHaveValue('2001.01.18');
    await expect(page.getByLabel('태어난 시간', { exact: true })).toHaveValue('21:05');
    await expect(page.getByText('고민')).toHaveCount(0);
    await expect(save(page)).toBeDisabled();

    await page.getByLabel('생년월일').click();
    const keypad = page.getByRole('group', { name: '숫자 키패드' });
    await keypad.getByRole('button', { name: '지우기' }).click();
    await expect(save(page)).toBeDisabled();
    await keypad.getByRole('button', { name: '9' }).click();
    await expect(page.getByLabel('생년월일')).toHaveValue('2001.01.19');
    await save(page).click();

    const dialog = page.getByRole('alertdialog', { name: '사주 정보를 바꿀까요?' });
    await expect(keypad).toBeHidden();
    const request = page.waitForRequest(
      (req) => req.method() === 'PUT' && req.url().endsWith('/api/me/saju'),
    );
    await dialog.getByRole('button', { name: '바꾸기' }).click();
    expect((await request).postDataJSON()).toMatchObject({
      name: '하늘',
      gender: 'FEMALE',
      birthDate: '2001-01-19',
      birthTime: '21:05',
      calendarType: 'SOLAR',
      concernCategory: 'CAREER',
    });
    await expect(save(page)).toHaveAttribute('aria-busy', 'true');
    await page.getByRole('button', { name: '뒤로 가기' }).click();
    await expect(page).toHaveURL(/\/my\/profile$/);

    await expect(page).toHaveURL(/\/my$/, { timeout: 15_000 });
    await expect(page.getByText('2001.01.19 21:05 · 양력 · 여성')).toBeVisible();
    await expect(page.getByText('사주 정보를 바꿨어요')).toBeVisible();
  });

  test('이름만 바꾸면 묻지 않고 저장한다', async ({ page }) => {
    await openEdit(page);
    await page.getByLabel('이름').fill('바다');
    await save(page).click();
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect(page).toHaveURL(/\/my$/, { timeout: 15_000 });
    await expect(page.getByText('바다', { exact: true })).toBeVisible();
  });

  test('틀린 칸에만 안내하고, 모두 고치거나 원래대로 돌리면 사라진다', async ({ page }) => {
    await openEdit(page);
    await page.getByLabel('이름').fill('하늘2!');
    await expect(page.getByText('한글·영문만 입력할 수 있어요')).toHaveCount(0);
    await page.getByLabel('생년월일').fill('20010230');
    await expect(page.getByText('존재하지 않는 날짜예요')).toBeVisible();
    await expect(save(page)).toBeDisabled();
    await page.getByLabel('생년월일').fill('20010118');
    await expect(page.getByText('존재하지 않는 날짜예요')).toHaveCount(0);

    await page.getByLabel('이름').fill('하늘2');
    await page.getByLabel('이름').blur();
    await expect(page.getByText('한글·영문만 입력할 수 있어요')).toBeVisible();
    await page.getByLabel('이름').fill('하늘');
    await expect(page.getByText('한글·영문만 입력할 수 있어요')).toHaveCount(0);
    await expect(save(page)).toBeDisabled();

    await page.getByRole('button', { name: '태어난 시간 모름' }).click();
    await expect(page.getByLabel('태어난 시간', { exact: true })).toBeDisabled();
    await expect(save(page)).toBeEnabled();
  });

  test('바꾼 내용이 있으면 나가기 전에 묻고, 나가면 버린다', async ({ page }) => {
    await openEdit(page);
    await page.getByRole('radio', { name: '남성' }).click();
    await page.getByRole('button', { name: '뒤로 가기' }).click();
    const dialog = page.getByRole('alertdialog', { name: '저장하지 않고 나갈까요?' });
    await dialog.getByRole('button', { name: '계속 수정' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('radio', { name: '남성' })).toBeChecked();

    await page.getByRole('button', { name: '뒤로 가기' }).click();
    await dialog.getByRole('button', { name: '나가기' }).click();
    await expect(page).toHaveURL(/\/my$/);
    await page.getByRole('link', { name: '사주 정보 수정' }).last().click();
    await expect(page.getByRole('radio', { name: '여성' })).toBeChecked();
    await page.getByRole('button', { name: '뒤로 가기' }).click();
    await expect(page).toHaveURL(/\/my$/);
  });

  test('저장하지 못하거나 오프라인이면 알리고 쓴 내용을 남긴다', async ({ page, context }) => {
    await page.addInitScript(() => {
      const fetch = window.fetch.bind(window);
      window.fetch = (input, init) =>
        input === '/api/me/saju' && init?.method === 'PUT'
          ? Promise.resolve(Response.json({ status: 500 }, { status: 500 }))
          : fetch(input, init);
    });
    await openEdit(page);
    await page.getByLabel('이름').fill('바다');
    await save(page).click();
    await expect(page.getByText('저장하지 못했어요. 다시 시도해주세요')).toBeVisible();
    await expect(page.getByLabel('이름')).toHaveValue('바다');

    await context.setOffline(true);
    await save(page).click();
    await expect(page.getByText('인터넷 연결을 확인해주세요')).toBeVisible();
    await expect(page.getByLabel('이름')).toHaveValue('바다');
  });
});
