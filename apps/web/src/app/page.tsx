import { HomeNav } from '@/features/home/containers/home-nav';

export default function Page() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8">
      <p className="text-headline font-bold text-common-white">사주 앱 메인 화면</p>
      <HomeNav />
    </main>
  );
}
