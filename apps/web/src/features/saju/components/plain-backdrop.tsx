'use client';

import type { ReactNode } from 'react';

import { useBackdropScene } from '../hooks/use-backdrop';
import { plainScene } from '../utils/backdrop';

/** 지연이나 오류 안내 뒤에 로딩이나 결과의 배경이 남지 않게 한다. */
export function PlainBackdrop({ children }: { children: ReactNode }) {
  useBackdropScene(plainScene);
  return children;
}
