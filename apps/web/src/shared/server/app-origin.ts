/** 기존 배포에서는 카카오 콜백 주소에서 웹 origin을 읽는다. */
export function appOrigin() {
  const url = process.env.APP_ORIGIN || process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI;
  return url ? new URL(url).origin : undefined;
}
