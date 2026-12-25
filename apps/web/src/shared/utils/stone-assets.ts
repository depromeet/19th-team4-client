/** 원석 이미지. 같은 이미지를 Figma 박스 두 가지에 쓴다. */
const GEM_IMAGE = { src: '/images/stone/gem.webp', width: 370, height: 285 } as const;

/** 주춧돌 이미지 (Figma `돌 a05`). 같은 이미지를 두 가지 크기로 쓴다. */
const FOUNDATION_IMAGE = {
  src: '/images/stone/foundation.webp',
  width: 512,
  height: 392,
} as const;

/**
 * 조약돌 이미지. Figma 스프라이트에서 돌 하나를 알파 경계에 딱 맞게 잘라, 가장 크게 쓰는 크기의 @3x 로 저장했다.
 * padding 은 Figma 박스와 잘라 낸 돌 사이의 여백이다. CSS padding 처럼 네 방향 모두 박스 너비에 대한 % 라서,
 * 박스 너비를 채운 이미지에 그대로 주면 레이아웃 박스와 보이는 돌의 자리가 Figma 와 같다.
 */
export const STONE_ASSETS = {
  /** 원석 (Figma `image` 의 원석 프레임 227.7×196.65. 사주 입력, 분석 중, 돌탑 소개) */
  gem: { ...GEM_IMAGE, padding: '26.35% 23.14% 18.29% 22.69%' },
  /** 같은 원석을 박스에 더 크게 둔 Asset/원석 Size=L (228×196.9. 사주 결과) */
  gemLarge: { ...GEM_IMAGE, padding: '25% 20.47% 15.41% 19.88%' },
  /** 주춧돌 (홈 15의 돌 65.7×51.3을 돌탑의 110px 박스에 둔 것. 왼쪽으로 3px 치우쳐 있다) */
  foundation: { ...FOUNDATION_IMAGE, padding: '5.15% 24.6% 2.73% 19.2%' },
  /** 같은 주춧돌을 크게 보여 주는 180×180 박스 (14 주춧돌) */
  foundationLarge: { ...FOUNDATION_IMAGE, padding: '17.6% 7.65%' },
  /** 미션돌 (Asset/돌 미션돌 220×142) */
  mission: {
    src: '/images/stone/mission.webp',
    width: 224,
    height: 156,
    padding: '11.52% 16.36% 5.76% 15.76%',
  },
} as const;
