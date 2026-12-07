import type { Metadata, Viewport } from 'next';
import { Geist_Mono } from 'next/font/google';
import localFont from 'next/font/local';

import { MobileShell } from '@/components/layout/MobileShell';

import './globals.css';

// Figma 기본 서체. 가변 폰트 하나로 Regular(400)·Medium(500)·SemiBold(600) 을 모두 쓴다
const pretendard = localFont({
  src: '../../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2',
  variable: '--font-pretendard',
  weight: '45 920',
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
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
    <html lang="ko" className={`${pretendard.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <MobileShell>{children}</MobileShell>
      </body>
    </html>
  );
}
