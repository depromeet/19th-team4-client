import { getTodayFortune } from '@/features/fortune/api';
import { TodayFortuneDetail } from '@/features/fortune/containers/today-fortune-detail';

export default async function TodayFortunePage() {
  const fortune = await getTodayFortune();
  return <TodayFortuneDetail fortune={fortune} />;
}
