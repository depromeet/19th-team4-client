/** 마일스톤 단계. 누적 높이가 기준에 처음 닿거나 넘을 때(>=) 단계마다 한 번 뜬다. */
export const MILESTONES = [
  { cm: 20, label: '20cm', copy: '텀블러 높이만큼\n쌓았어요' },
  { cm: 50, label: '50cm', copy: '여행 가방 높이만큼\n쌓았어요' },
  { cm: 100, label: '1m', copy: '기타 높이만큼\n쌓았어요' },
  { cm: 180, label: '1.8m', copy: '냉장고 높이만큼\n쌓았어요' },
  { cm: 300, label: '3m', copy: '농구 골대 높이만큼\n쌓았어요' },
  { cm: 500, label: '5m', copy: '기린 키만큼\n쌓았어요' },
] as const;

export const findMilestone = (cm: number) => MILESTONES.find((milestone) => milestone.cm === cm);

/** 높이가 before → after(mm)로 바뀔 때 새로 닿은 단계. 두 단계를 한 번에 넘으면 높은 쪽이다. */
export function crossedMilestone(beforeMm: number, afterMm: number) {
  return MILESTONES.findLast(({ cm }) => beforeMm < cm * 10 && cm * 10 <= afterMm);
}
