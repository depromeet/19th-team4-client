import Link from 'next/link';

const NAV_ITEMS = [
  { href: '/terms', label: '약관 동의' },
  { href: '/analyzing', label: '사주 분석 로딩' },
  { href: '/fortune/today', label: '오늘의 운세 상세' },
  { href: '/components-mock', label: '공통 컴포넌트 Mock' },
] as const;

export function HomeNav() {
  return (
    <nav className="flex w-full flex-col gap-3">
      {NAV_ITEMS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          className="flex h-14 items-center justify-center rounded-full border border-foreground/40 bg-foreground/10 text-base font-medium text-foreground backdrop-blur transition-colors hover:bg-foreground/20"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
