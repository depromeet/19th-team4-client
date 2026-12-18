import { type NextRequest, NextResponse } from 'next/server';

import { BFF_ERRORS, apiError, backendFetch, isSameOrigin } from '@/shared/server/backend';
import { ACCESS, REFRESH, setSession } from '@/shared/server/session';

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return apiError(BFF_ERRORS.INVALID_ORIGIN);

  const access = request.cookies.get(ACCESS)?.value;
  const refreshToken = request.cookies.get(REFRESH)?.value;
  if (refreshToken) {
    try {
      await backendFetch('/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(access ? { Authorization: 'Bearer ' + access } : {}),
        },
        body: JSON.stringify({ refreshToken }),
      });
    } catch {
      // 백엔드에 연결되지 않아도 이 브라우저의 세션은 종료한다.
    }
  }
  const response = new NextResponse(null, { status: 204 });
  setSession(response, null);
  return response;
}
