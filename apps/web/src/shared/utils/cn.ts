import { createCn } from 'cn/config';

/**
 * 클래스 이름을 합치고, 충돌하는 Tailwind 클래스는 뒤의 것만 남긴다. (clsx + tailwind-merge)
 * theme.css 에 더한 글자 크기·radius 토큰을 알려 줘야 글자 색 등과 헷갈리지 않는다.
 * theme.css 에 이 토큰을 더하거나 지우면 여기도 함께 고친다.
 */
export const cn = createCn({
  extend: {
    theme: {
      text: [
        'display',
        'headline',
        'title-lg',
        'title-md',
        'title-sm',
        'body-lg',
        'body-md',
        'body-md-strong',
        'body-sm',
        'caption',
      ],
      radius: ['12', '14', '16', '20'],
    },
  },
});
