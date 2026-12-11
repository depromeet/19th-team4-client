import { HttpResponse, type JsonBodyType } from 'msw';

export function apiResponse<T extends JsonBodyType>(data: T, status = 200) {
  return HttpResponse.json({ status, data }, { status });
}

export function apiProblem(status: number, code: string, message: string) {
  return HttpResponse.json({ status, code, message }, { status });
}
