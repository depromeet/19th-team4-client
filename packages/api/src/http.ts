/**
 * orval 이 생성한 API 함수가 사용하는 fetch 래퍼(mutator).
 * - 기본 주소는 NEXT_PUBLIC_API_BASE_URL (없으면 같은 출처, MSW 가 가로챈다)
 * - 세션은 HttpOnly 쿠키로 주고받는다.
 * - 2xx 가 아니면 RFC 9457 Problem Details 를 담은 ApiError 를 던진다.
 */
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code?: string,
    public readonly detail?: string,
  ) {
    super(detail ?? `API ${status}`);
    this.name = 'ApiError';
  }
}

/** orval 이 오류 타입 자리에 쓰는 타입 */
export type ErrorType<_Error> = ApiError;
/** orval 이 요청 본문 자리에 쓰는 타입 */
export type BodyType<Body> = Body;

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export async function http<T>(url: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE_URL}${url}`, { ...init, credentials: 'include' });
  const body = await readJson(response);
  if (!response.ok) {
    const { code, detail } = (body ?? {}) as { code?: unknown; detail?: unknown };
    throw new ApiError(
      response.status,
      typeof code === 'string' ? code : undefined,
      typeof detail === 'string' ? detail : undefined,
    );
  }
  return body as T;
}
