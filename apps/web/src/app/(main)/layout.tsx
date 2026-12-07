import { MobileShell } from '@/components/layout/MobileShell';

export default function MainLayout({ children }: LayoutProps<'/'>) {
  return <MobileShell bloom="peach">{children}</MobileShell>;
}
