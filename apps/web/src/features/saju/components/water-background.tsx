import Image from 'next/image';

import waterTexture from '../assets/water-texture.webp';

/** 사주 결과 배경: 물결 질감 위에 95% 검정을 덮어 아주 옅게 비친다. */
export function WaterBackground() {
  return (
    <div
      aria-hidden
      className="shell-background pointer-events-none absolute inset-0 -z-10 bg-common-black"
    >
      <div className="relative mx-auto h-full max-w-120 min-[481px]:mask-[linear-gradient(to_right,transparent,black_20%,black_80%,transparent)]">
        <Image src={waterTexture} alt="" fill sizes="480px" className="object-cover" />
        <div className="absolute inset-0 bg-common-black/95" />
      </div>
    </div>
  );
}
