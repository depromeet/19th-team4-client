import { setupServer } from 'msw/node';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { getHealth } from '../index';
import { handlers } from './handlers';

const server = setupServer(...handlers);
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterAll(() => server.close());

describe('health 목', () => {
  it('서버 상태를 알려준다', async () => {
    expect(await getHealth()).toEqual({ status: 'UP' });
  });
});
