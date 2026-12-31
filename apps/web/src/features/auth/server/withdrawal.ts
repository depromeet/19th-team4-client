import type { MyPageResponse, WithdrawalRequest } from '@moun/api/server';
import type { NextRequest } from 'next/server';
import { createHash } from 'node:crypto';

import { loginPath } from '@/shared/auth/return-path';
import { backendFetch } from '@/shared/server/backend';
import { ACCESS } from '@/shared/server/session';

function withdrawalSession(request: NextRequest) {
  const token = request.cookies.get(ACCESS)?.value;
  if (!token) return null;
  return {
    headers: { Authorization: 'Bearer ' + token },
    binding: createHash('sha256').update(token).digest('base64url'),
  };
}

export function withdrawalFailure(status?: number) {
  if (status === 401) return loginPath('/my?dialog=withdraw');
  const error = status === 403 ? 'mismatch' : 'failed';
  return '/my?dialog=withdraw&withdrawalError=' + error;
}

export async function prepareWithdrawal(
  request: NextRequest,
  provider: MyPageResponse['provider'],
) {
  const session = withdrawalSession(request);
  if (!session) return withdrawalFailure(401);

  try {
    const response = await backendFetch('/me', { headers: session.headers });
    if (!response.ok) return withdrawalFailure(response.status);
    const { data }: { data: MyPageResponse } = await response.json();
    if (data.provider !== provider) return withdrawalFailure();
    return { entry: 'withdraw', sessionBinding: session.binding } as const;
  } catch {
    return withdrawalFailure();
  }
}

export async function completeWithdrawal(
  request: NextRequest,
  binding: string,
  body: WithdrawalRequest,
) {
  const session = withdrawalSession(request);
  if (!session) return withdrawalFailure(401);
  if (binding !== session.binding) return withdrawalFailure();

  try {
    // 인가 코드는 한 번만 쓸 수 있어 갱신 후 재시도하지 않는다.
    const response = await backendFetch('/me', {
      method: 'DELETE',
      headers: { ...session.headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return response.status === 204 ? null : withdrawalFailure(response.status);
  } catch {
    return withdrawalFailure();
  }
}
