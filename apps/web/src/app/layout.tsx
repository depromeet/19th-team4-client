import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';

import { MobileShell } from '@/shared/components/layout/mobile-shell';
import { Providers } from '@/shared/containers/providers';

import './globals.css';

// 디자인 기본 서체. pretendard 패키지의 한글 2,350자 서브셋을 굵기별로 받는다.
const pretendard = localFont({
  src: [
    { path: './fonts/Pretendard-Regular.subset.woff2', weight: '400' },
    { path: './fonts/Pretendard-Medium.subset.woff2', weight: '500' },
    { path: './fonts/Pretendard-SemiBold.subset.woff2', weight: '600' },
    { path: './fonts/Pretendard-Bold.subset.woff2', weight: '700' },
    {
      path: '../../node_modules/pretendard/dist/web/static/woff2-subset/Pretendard-Regular.subset.woff2',
      weight: '400',
    },
    {
      path: '../../node_modules/pretendard/dist/web/static/woff2-subset/Pretendard-Medium.subset.woff2',
      weight: '500',
    },
    {
      path: '../../node_modules/pretendard/dist/web/static/woff2-subset/Pretendard-SemiBold.subset.woff2',
      weight: '600',
    },
    {
      path: '../../node_modules/pretendard/dist/web/static/woff2-subset/Pretendard-Bold.subset.woff2',
      weight: '700',
    },
  ],
  variable: '--font-pretendard',
  display: 'swap',
  fallback: ['-apple-system', 'BlinkMacSystemFont', 'Apple SD Gothic Neo', 'sans-serif'],
});

export const metadata: Metadata = {
  title: '19th Team4',
  description: '19th Team4 웹 서비스',
};

// 웹뷰에서 노치/홈 인디케이터 영역까지 그리고, 입력 시 확대되지 않게 한다
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: '#000000',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ko" className={`${pretendard.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Providers>
          <MobileShell>{children}</MobileShell>
        </Providers>
      </body>
    </html>
  );
}
