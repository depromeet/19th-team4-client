import Link from 'next/link';

const NAV_ITEMS = [
  { href: '/terms', label: '약관 동의' },
  { href: '/analyzing', label: '사주 분석 로딩' },
  { href: '/components-mock', label: '공통 컴포넌트 Mock' },
] as const;

export function HomeNav() {
  return (
    <nav className="flex w-full flex-col gap-3">
      {NAV_ITEMS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          className="flex h-14 items-center justify-center rounded-full border border-line-strong bg-surface-card text-body-lg text-label-strong backdrop-blur transition-colors hover:bg-surface-card-strong"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
