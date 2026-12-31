import { SajuBackdrop } from '@/features/saju/containers/saju-backdrop';

export default function Layout({ children }: LayoutProps<'/saju'>) {
  return <SajuBackdrop>{children}</SajuBackdrop>;
}
