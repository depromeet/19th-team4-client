import { expect, test, type Page } from '@playwright/test';

const guide = '/terms/withdrawal';
const confirmation = '/my?dialog=withdraw';

async function signedOut(page: Page) {
  await page.addInitScript(() => {
    const fetch = window.fetch.bind(window);
    window.fetch = (input, init) =>
      input === '/api/me' && !sessionStorage.getItem('test-signed-in')
        ? Promise.resolve(Response.json({ code: 'MISSING_ACCESS_TOKEN' }, { status: 401 }))
        : fetch(input, init);
  });
}

test('비로그인 사용자가 이메일 요청 방법을 확인하고 카카오 인증 후 확인 창으로 돌아온다', async ({
  page,
}) => {
  await signedOut(page);
  await page.goto(guide);
  await expect(page.getByRole('heading', { name: '계정 삭제 안내' })).toBeVisible();
  const href = await page
    .getByRole('link', { name: '이메일로 삭제 요청하기' })
    .getAttribute('href');
  const mail = new URL(href!);
  expect(mail.protocol).toBe('mailto:');
  expect(mail.pathname).toBe('depromeet-19th-team-4@googlegroups.com');
  expect(mail.searchParams.get('subject')).toBe('[모운] 계정 삭제 요청');
  expect(mail.searchParams.get('body')).toContain('본인 확인');

  // 외부 인증 왕복은 대체한다. 실제 콜백의 상태 검증과 복귀 주소는 kakao.test.ts에서 확인한다.
  await page.context().route('**/auth/kakao/login?entry=withdraw', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: `<script>sessionStorage.setItem('test-signed-in', '1'); location.replace('${confirmation}')</script>`,
    }),
  );
  await page.getByRole('button', { name: '카카오 로그인 후 탈퇴하기' }).click();
  await expect(page).toHaveURL(confirmation);
  await expect(page.getByRole('alertdialog', { name: '정말 탈퇴할까요?' })).toBeVisible();
});

test('비로그인 상태로 확인 창에 직접 접근하면 공개 안내로 이동한다', async ({ page }) => {
  await signedOut(page);
  await page.goto(confirmation);
  await expect(page).toHaveURL(guide);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: '카카오 로그인 후 탈퇴하기' })).toBeVisible();
});

test('미가입 안내 후에도 이메일 요청과 로그인 재시도가 가능하다', async ({ page }) => {
  await signedOut(page);
  await page.goto(guide + '?loginError=unregistered');
  await expect(
    page.getByRole('alert').filter({ hasText: '가입된 계정을 찾을 수 없어요' }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: '이메일로 삭제 요청하기' })).toBeVisible();
  await expect(page.getByRole('button', { name: '카카오 로그인 후 탈퇴하기' })).toBeEnabled();
});

test('로그인 상태에서는 바로 확인 창을 열고 취소하면 삭제 요청을 보내지 않는다', async ({
  page,
}) => {
  const deletes: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'DELETE') deletes.push(request.url());
  });
  await page.goto(guide);
  await page.getByRole('button', { name: '회원 탈퇴하기' }).click();
  await expect(page).toHaveURL(confirmation);
  await page.getByRole('button', { name: '취소' }).click();
  await expect(page).toHaveURL('/my');
  expect(deletes).toEqual([]);
});

test('탈퇴 실패 시 확인 창에서 재시도할 수 있고 성공 후에는 다시 로그인해야 한다', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const fetch = window.fetch.bind(window);
    let failed = false;
    window.fetch = (input, init) => {
      if (input === '/api/me' && init?.method === 'DELETE' && !failed) {
        failed = true;
        return Promise.resolve(Response.json({ message: '삭제하지 못했어요.' }, { status: 500 }));
      }
      return fetch(input, init);
    };
  });
  await page.goto(confirmation);
  const confirm = page.getByRole('button', { name: '탈퇴하기' });
  await confirm.click();
  await expect(page.getByRole('alertdialog').getByRole('alert')).toHaveText('삭제하지 못했어요.');
  await confirm.click();
  await expect(confirm).toBeDisabled();
  await expect(page).toHaveURL('/');
  await page.goto(confirmation);
  await expect(page).toHaveURL(guide);
  await expect(page.getByRole('button', { name: '카카오 로그인 후 탈퇴하기' })).toBeVisible();
});

test('최종 확인 중 세션이 만료되면 공개 안내에서 다시 로그인한다', async ({ page }) => {
  await page.addInitScript(() => {
    const fetch = window.fetch.bind(window);
    let expired = false;
    window.fetch = (input, init) => {
      if (input === '/api/me') {
        if (init?.method === 'DELETE') expired = true;
        if (expired)
          return Promise.resolve(Response.json({ code: 'MISSING_ACCESS_TOKEN' }, { status: 401 }));
      }
      return fetch(input, init);
    };
  });
  await page.goto(confirmation);
  await page.getByRole('button', { name: '탈퇴하기' }).click();
  await expect(page).toHaveURL(guide);
  await expect(page.getByRole('button', { name: '카카오 로그인 후 탈퇴하기' })).toBeEnabled();
});
