import { Stone } from '@/shared/components/ui/stone';

/** 돌탑의 돌. 박스는 110×56(주춧돌), 110×71(미션돌)이다. */
export function TowerStone({ foundation = false }: { foundation?: boolean }) {
  return <Stone type={foundation ? 'foundation' : 'mission'} className="w-[110px]" />;
}
