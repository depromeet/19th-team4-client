import { HomeNav } from '@/domains/home/components/HomeNav';

export default function Page() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8">
      <p className="text-white font-bold text-2xl">사주 앱 메인 화면</p>
      <HomeNav />
    </main>
  );
}
