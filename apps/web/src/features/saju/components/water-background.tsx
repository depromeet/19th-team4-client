import Image from 'next/image';

import shellStyles from '@/shared/components/layout/mobile-shell.module.css';

import waterTexture from '../assets/water-texture.webp';

/** 원본 물결은 첫 화면에 희미하게 비치고, 아래는 검정으로 이어진다. */
export function WaterBackground() {
  return (
    <div aria-hidden className={shellStyles.background}>
      <Image
        src={waterTexture}
        alt=""
        sizes="480px"
        style={{
          width: `min(100%, 30rem, calc(100dvh * ${waterTexture.width} / ${waterTexture.height}))`,
        }}
        className="absolute top-0 left-1/2 h-auto -translate-x-1/2 mask-[radial-gradient(ellipse_at_center,black_45%,transparent_78%)] opacity-5"
      />
    </div>
  );
}
