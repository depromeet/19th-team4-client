import { http as mswHttp, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { ApiError, http } from './http';

const server = setupServer(
  mswHttp.get('*/json', () => HttpResponse.json({ ok: true })),
  mswHttp.get('*/empty', () => new HttpResponse(null, { status: 200 })),
  mswHttp.get('*/html', () => HttpResponse.text('<html>login</html>')),
  mswHttp.delete('*/no-content', () => new HttpResponse(null, { status: 204 })),
  mswHttp.get('*/problem', () =>
    HttpResponse.json({ status: 404, code: 'NOPE', detail: '없어요.' }, { status: 404 }),
  ),
);
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterAll(() => server.close());

describe('http', () => {
  it('JSON 본문을 돌려준다', async () => {
    expect(await http('/json')).toEqual({ ok: true });
  });

  it('204 는 본문 없이 성공한다', async () => {
    await expect(http('/no-content', { method: 'DELETE' })).resolves.toBeUndefined();
  });

  it('2xx 인데 본문이 없거나 JSON 이 아니면 INVALID_RESPONSE 로 실패한다', async () => {
    await expect(http('/empty')).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
    await expect(http('/html')).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });

  it('실패 응답은 Problem Details 를 담은 ApiError 다', async () => {
    const error = await http('/problem').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, code: 'NOPE', detail: '없어요.' });
  });
});
