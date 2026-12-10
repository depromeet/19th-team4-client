import { getTodayFortune } from '@/domains/fortune/api';
import { TodayFortuneDetail } from '@/domains/fortune/components/TodayFortuneDetail';

export default async function TodayFortunePage() {
  const fortune = await getTodayFortune();
  return <TodayFortuneDetail fortune={fortune} />;
}
