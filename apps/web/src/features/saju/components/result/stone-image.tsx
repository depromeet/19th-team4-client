import Image from 'next/image';

import type { LoadedStone } from '../../utils/stone-images';

/** 돌 하나. 이미지가 없으면 돌 자리에 빠진 필드 이름을 보여준다. */
export function StoneImage({ stone, width }: { stone: LoadedStone; width: number }) {
  const height = width * stone.ratio;
  if (!stone.src) {
    return (
      <span
        className="grid place-items-center rounded-[50%] border border-dashed border-label-alternative bg-background-card p-6 text-center text-body-md text-label-strong"
        style={{ width, height }}
      >
        {stone.fieldName}
      </span>
    );
  }
  return (
    <Image
      unoptimized
      loading="eager"
      src={stone.src}
      alt=""
      width={width}
      height={height}
      draggable={false}
      onError={(event) => {
        // 깨진 그림 표시 대신 비워 둔다.
        event.currentTarget.style.visibility = 'hidden';
      }}
      className="max-w-none object-contain select-none"
      style={{ width, height }}
    />
  );
}
