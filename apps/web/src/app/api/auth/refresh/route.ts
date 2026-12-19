import { type NextRequest, NextResponse } from 'next/server';

import { BFF_ERRORS, apiError, backendFetch, isSameOrigin } from '@/shared/server/backend';
import { REFRESH, setSession, tokenResponse } from '@/shared/server/session';

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return apiError(BFF_ERRORS.INVALID_ORIGIN);

  const refreshToken = request.cookies.get(REFRESH)?.value;
  if (!refreshToken) {
    const response = apiError(BFF_ERRORS.MISSING_REFRESH_TOKEN);
    setSession(response, null);
    return response;
  }

  try {
    const upstream = await backendFetch('/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });

    if (!upstream.ok) {
      const response = NextResponse.json(
        { code: BFF_ERRORS.REFRESH_FAILED.code },
        { status: upstream.status },
      );
      if ([400, 401, 403].includes(upstream.status)) setSession(response, null);
      return response;
    }

    const { data } = tokenResponse.parse(await upstream.json());
    const response = new NextResponse(null, { status: 204 });
    setSession(response, data);
    return response;
  } catch {
    return apiError(BFF_ERRORS.REFRESH_FAILED);
  }
}
