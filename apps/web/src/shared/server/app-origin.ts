export function appOrigin() {
  const url = process.env.APP_ORIGIN || process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI;
  return url ? new URL(url).origin : undefined;
}
