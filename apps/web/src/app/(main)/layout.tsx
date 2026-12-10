import { MobileShell } from '@/shared/components/layout/mobile-shell';

export default function MainLayout({ children }: LayoutProps<'/'>) {
  return <MobileShell bloom="peach">{children}</MobileShell>;
}
