import { Stone } from '@/shared/components/ui/stone';

/** 돌탑의 돌. 박스는 Figma Asset/돌 과 같은 110×39(주춧돌), 110×71(미션돌)이라 쌓인 높이가 바뀌지 않는다. */
export function TowerStone({ foundation = false }: { foundation?: boolean }) {
  return <Stone type={foundation ? 'foundation' : 'mission'} className="w-[110px]" />;
}
