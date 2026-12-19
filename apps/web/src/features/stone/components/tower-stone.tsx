const foundationImage = {
  src: '/images/stone/tower-foundation.png',
  width: 1024,
  height: 376,
  className: 'w-[106.22px]',
};

const missionImage = {
  src: '/images/stone/mission.png',
  width: 1414,
  height: 1112,
  // 시안에서 잘라낸 원본의 위아래 투명 여백
  className: 'relative top-[0.5px] -my-[1.62px] w-[94.4px]',
};

export function TowerStone({ foundation = false }: { foundation?: boolean }) {
  const { className, ...image } = foundation ? foundationImage : missionImage;
  return (
    <div aria-hidden className="flex w-[110px] justify-center overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- 원본 비율이 바뀌면 쌓인 돌 높이도 따라 바뀐다. */}
      <img {...image} alt="" className={`block h-auto self-start ${className}`} />
    </div>
  );
}
