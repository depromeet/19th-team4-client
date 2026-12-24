'use client';

import type { StoneResponse } from '@moun/api/server';
import Image from 'next/image';
import { type CSSProperties, useState } from 'react';

import { cn } from '@/shared/utils/cn';
import { STONE_ASSETS } from '@/shared/utils/stone-assets';

type Stone = Pick<StoneResponse, 'assetUrl' | 'type' | 'status'>;

export function stoneFallbackSrc(stone: Pick<Stone, 'type'>) {
  return STONE_ASSETS[stone.type === 'FOUNDATION' ? 'foundation' : 'mission'].src;
}

export function stoneRemoteSrc(stone: Pick<Stone, 'assetUrl'>) {
  return stone.assetUrl?.startsWith('https://') ? stone.assetUrl : null;
}

/** 돌탑의 돌 하나. 기본 크기는 홈 돌탑의 100×100px 이다. */
export function TowerStone({
  stone,
  alt = '',
  size = 100,
  loading,
  className,
  style,
}: {
  stone: Stone;
  alt?: string;
  size?: number;
  /** 기본은 받은 돌만 바로 불러온다. 화면 밖에서 움직여 들어오는 돌은 eager 로 미리 불러 둔다. */
  loading?: 'eager' | 'lazy';
  className?: string;
  style?: CSSProperties;
}) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const remote = stoneRemoteSrc(stone);
  const src = remote && remote !== failedUrl ? remote : null;

  return (
    <Image
      unoptimized
      loading={loading ?? (stone.status === 'RECEIVED' ? 'eager' : 'lazy')}
      src={src ?? stoneFallbackSrc(stone)}
      width={size}
      height={size}
      alt={alt}
      draggable={false}
      onError={src ? () => setFailedUrl(src) : undefined}
      style={size === 100 ? style : { width: size, height: size, ...style }}
      className={cn(
        'pointer-events-none object-contain select-none',
        size === 100 && 'size-[100px]',
        className,
      )}
    />
  );
}
