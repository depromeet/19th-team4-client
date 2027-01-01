import Link from 'next/link';

import { BackButton } from '@/shared/components/back-button';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { Icon } from '@/shared/components/ui/icon';

const POLICIES = [
  { label: '이용약관', href: '/my/policy/service' },
  { label: '개인정보 수집·이용 동의', href: '/my/policy/privacy' },
] as const;

/** 22-5 약관 및 정책 */
export function PolicyListScreen() {
  return (
    <main className="flex flex-1 flex-col">
      <ScreenHeader
        className="-mx-2"
        left={<BackButton fallback="/my" />}
        right={<div className="size-11" />}
      >
        <h1 className="text-center text-title-md">약관 및 정책</h1>
      </ScreenHeader>
      <ul role="list" className="-mx-2 pt-4 pb-6">
        {POLICIES.map(({ label, href }) => (
          <li key={href}>
            <Link href={href} className="flex items-center gap-3 py-3 active:opacity-70">
              <span className="min-w-0 flex-1 text-body-lg">{label}</span>
              <Icon name="chevron-right" className="shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
