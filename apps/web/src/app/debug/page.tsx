import { HomeNav } from '@/features/home/containers/home-nav';

export default function DebugPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8">
      <h1 className="text-headline font-bold text-common-white">디버깅 메뉴</h1>
      <HomeNav />
    </main>
  );
}
