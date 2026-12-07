import { createCn } from 'cn/engine';

import tables from './cn-tables';

/**
 * 클래스 이름을 합치고, 충돌하는 Tailwind 클래스는 뒤의 것만 남긴다. (clsx + tailwind-merge)
 * 규칙표(cn-tables.ts)는 테마 토큰까지 담아 미리 만든다. theme.css 를 고치면 `pnpm cn:tables` 로 다시 만든다.
 */
export const cn = createCn(tables);
