import { expect, type Page, test } from '@playwright/test';

/** 로그인은 쿠키로 하므로, 로그인한 사용자는 온보딩 상태 조회가 성공하도록 응답을 바꿔 흉내 낸다. */
function signIn(page: Page) {
  return page.addInitScript(() => {
    const fetch = window.fetch.bind(window);
    window.fetch = (input, init) =>
      input === '/api/me/onboarding'
        ? Promise.resolve(
            Response.json({ status: 200, data: { hasSajuProfile: false, hasActiveWish: false } }),
          )
        : fetch(input, init);
  });
}

/** 상황부터 태어난 시간(모름)까지 답해 약관 시트를 연다 */
async function answerQuestions(page: Page) {
  await page.goto('/onboarding');
  await page.getByRole('radio', { name: '구직 중이에요' }).click();
  await expect(page).toHaveURL(/\?step=concern$/);
  await page.getByRole('textbox', { name: '고민' }).press('Enter');
  await page.getByRole('radio', { name: '여자' }).click();
  await page.getByRole('textbox', { name: '이름' }).fill('김돌탑');
  await page.getByRole('textbox', { name: '이름' }).press('Enter');
  await page.getByRole('textbox', { name: '생년월일' }).fill('19990228');
  await page.getByRole('textbox', { name: '생년월일' }).press('Enter');
  await page.getByRole('checkbox', { name: '시간 모름' }).check();
  await expect(page).toHaveURL(/\?step=terms$/);
}

test('로그인 후 소원이 없으면 랜딩에서 홈을 거쳐 온보딩을 시작한다', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([
    { name: 'moun-access', value: 'access', httpOnly: true, url: new URL('/', baseURL).href },
  ]);
  await page.addInitScript(() => {
    const fetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      if (input === '/api/home')
        return Promise.resolve(Response.json({ code: 'WISH_NOT_FOUND' }, { status: 404 }));
      if (input === '/api/fortunes/today') return Promise.resolve(Response.json({ data: {} }));
      return fetch(input, init);
    };
  });

  const response = await page.goto('/');
  expect(response?.url()).toBe(new URL('/home', baseURL).href);
  await expect(page).toHaveURL('/onboarding');
  await expect(page.getByRole('heading', { name: '직장·취업 상황을 알려주세요' })).toBeVisible();
});

test('기존 계정 로그인은 환영 화면 위에 시트로 열린다', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: '이미 계정이 있어요' }).click();
  const sheet = page.getByRole('dialog', { name: '기존 계정으로 로그인하기' });
  await expect(sheet.getByRole('button', { name: '카카오로 시작하기' })).toBeVisible();
  await sheet.getByRole('button', { name: '닫기' }).click();
  await expect(sheet).toBeHidden();
  await expect(page).toHaveURL('/');

  // 로그인에 실패해 돌아오면 시트가 열린 채로 알린다
  await page.goto('/?login=1&loginError=1');
  await expect(sheet.getByRole('alert')).toBeVisible();
});

test('다음 버튼 없이 답한 정보로 사주 분석을 요청한다', async ({ page }) => {
  await signIn(page);
  await page.goto('/');
  await page.getByRole('link', { name: '처음 왔어요' }).click();
  await expect(page).toHaveURL(/\/onboarding$/);
  await expect(page.getByRole('button', { name: '다음' })).toHaveCount(0);

  // 방향키로 고르는 동안에는 넘어가지 않고, Enter 로 넘어간다
  await page.getByRole('radio', { name: '학생이에요' }).focus();
  await page.keyboard.press('ArrowDown');
  const jobSeeking = page.getByRole('radio', { name: '구직 중이에요' });
  await expect(jobSeeking).toBeChecked();
  await page.waitForTimeout(600);
  await expect(page).toHaveURL(/\/onboarding$/);
  await jobSeeking.press('Enter');

  const concern = page.getByRole('textbox', { name: '고민' });
  await expect(concern).toBeFocused();
  await concern.pressSequentially('가'.repeat(52));
  await expect(concern).toHaveValue('가'.repeat(50));
  await concern.press('Enter');

  const name = page.getByRole('textbox', { name: '이름' });
  await expect(name).toBeFocused();
  await name.fill('김돌탑');
  await name.press('Enter');
  await expect(page.getByText('성별을 골라주세요')).toBeVisible();
  await page.getByRole('radio', { name: '여자' }).click();
  await name.press('Enter');

  const date = page.getByRole('textbox', { name: '생년월일' });
  await date.fill('19990230');
  await expect(date).toHaveValue('1999.02.30');
  await expect(page.getByText('존재하지 않는 날짜예요')).toBeVisible();
  await date.press('Enter');
  await expect(page).toHaveURL(/\?step=birth-date$/);
  await date.fill('19990228');
  await date.press('Enter');

  const time = page.getByRole('textbox', { name: '태어난 시간' });
  await time.fill('2530');
  await expect(time).toHaveValue('25:30');
  await time.press('Enter');
  await expect(page).toHaveURL(/\?step=birth-time$/);
  await page.getByRole('checkbox', { name: '시간 모름' }).check();

  const sheet = page.getByRole('dialog', { name: /약관 동의가 필요해요/ });
  const agree = sheet.getByRole('button', { name: '동의하기' });
  await expect(agree).toBeDisabled();
  await sheet.getByRole('checkbox', { name: /전체 이용약관/ }).check();
  const request = page.waitForRequest(
    (req) => req.method() === 'POST' && new URL(req.url()).pathname === '/saju/analyses',
  );
  await agree.click();
  expect((await request).postDataJSON()).toEqual({
    requestKey: expect.stringMatching(/^[0-9a-f-]{36}$/),
    name: '김돌탑',
    gender: 'FEMALE',
    birthDate: '1999-02-28',
    calendarType: 'SOLAR',
    birthTime: null,
    concernCategory: 'CAREER',
  });
  await expect(page).toHaveURL(/\/saju\/result$/, { timeout: 20_000 });
});

test('로그인 전이면 동의한 뒤 계정 시트를 열고, 닫으면 태어난 시간으로 돌아간다', async ({
  page,
}) => {
  await answerQuestions(page);
  await page.getByRole('checkbox', { name: /전체 이용약관/ }).check();
  await page.getByRole('button', { name: '동의하기' }).click();
  await expect(page).toHaveURL(/\?step=account$/);
  const sheet = page.getByRole('dialog', { name: /계정을 선택해 주세요/ });
  await expect(sheet.getByRole('button', { name: '카카오로 시작하기' })).toBeVisible();

  await sheet.getByRole('button', { name: '닫기' }).click();
  await expect(sheet).toBeHidden();
  await expect(page).toHaveURL(/\?step=birth-time$/);
  await page.getByRole('button', { name: '뒤로 가기' }).click();
  await expect(page.getByRole('textbox', { name: '생년월일' })).toHaveValue('1999.02.28');
});

test('약관 전문을 보고 돌아와도 시트와 동의가 남아 있다', async ({ page }) => {
  await answerQuestions(page);
  const sheet = page.getByRole('dialog', { name: /약관 동의가 필요해요/ });
  await sheet.getByRole('checkbox', { name: /만 14세/ }).check();
  await sheet.getByRole('link').first().click();
  await expect(page).toHaveURL(/\/terms\/privacy$/);
  // 전문 위에 시트가 남아 가리지 않는다
  await expect(sheet).toBeHidden();
  await page.getByRole('button', { name: '동의하기' }).click();
  await expect(page).toHaveURL(/\?step=terms$/);
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole('checkbox', { name: /만 14세/ })).toBeChecked();
});

test('정보 입력 중에 새로고침해도 같은 단계에서 입력값을 이어서 쓴다', async ({ page }) => {
  await page.goto('/onboarding');
  await page.getByRole('radio', { name: '이직하고 싶어요' }).click();
  await page.getByRole('textbox', { name: '고민' }).fill('면접이 걱정이에요');
  await page.getByRole('textbox', { name: '고민' }).press('Enter');
  const name = page.getByRole('textbox', { name: '이름' });
  await name.fill('김돌탑');
  await page.getByRole('radio', { name: '여자' }).click();

  await page.reload();
  await expect(page).toHaveURL(/\?step=name$/);
  await expect(name).toHaveValue('김돌탑');
  await expect(page.getByRole('radio', { name: '여자' })).toBeChecked();
  await page.getByRole('button', { name: '뒤로 가기' }).click();
  await expect(page.getByRole('textbox', { name: '고민' })).toHaveValue('면접이 걱정이에요');
  await page.getByRole('button', { name: '뒤로 가기' }).click();
  await expect(page.getByRole('radio', { name: '이직하고 싶어요' })).toBeChecked();
});

test('앞 질문에 답하지 않고 들어오면 처음 비어 있는 질문으로 돌아간다', async ({ page }) => {
  await page.goto('/onboarding?step=birth-date');
  await expect(page).toHaveURL(/\/onboarding$/);
  await expect(page.getByRole('radio', { name: '학생이에요' })).toBeVisible();
});
