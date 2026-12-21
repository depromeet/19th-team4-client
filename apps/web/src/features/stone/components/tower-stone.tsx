'use client';

import type { StoneResponse } from '@moun/api/server';
import Image from 'next/image';
import { useState } from 'react';

import { STONE_ASSETS } from '@/shared/utils/stone-assets';

export function TowerStone({ stone, alt = '' }: { stone: StoneResponse; alt?: string }) {
  const { assetUrl, type } = stone;
  const [failedUrl, setFailedUrl] = useState<string>();
  const remote = assetUrl?.startsWith('https://') && assetUrl !== failedUrl ? assetUrl : null;
  const fallback = STONE_ASSETS[type === 'FOUNDATION' ? 'foundation' : 'mission'];

  return (
    <Image
      unoptimized
      loading={stone.status === 'RECEIVED' ? 'eager' : 'lazy'}
      src={remote ?? fallback.src}
      width={100}
      height={100}
      alt={alt}
      draggable={false}
      onError={remote ? () => setFailedUrl(remote) : undefined}
      className="pointer-events-none size-[100px] object-contain select-none"
    />
  );
}
