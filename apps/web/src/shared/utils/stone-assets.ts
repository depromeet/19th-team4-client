/** 원석 이미지. 같은 이미지를 Figma 박스 두 가지에 쓴다. */
const GEM_IMAGE = { src: '/images/stone/gem.webp', width: 370, height: 285 } as const;

/**
 * 조약돌 이미지. Figma 스프라이트에서 돌 하나를 알파 경계에 딱 맞게 잘라, 가장 크게 쓰는 크기의 @3x 로 저장했다.
 * padding 은 Figma 박스와 잘라 낸 돌 사이의 여백이다. CSS padding 처럼 네 방향 모두 박스 너비에 대한 % 라서,
 * 박스 너비를 채운 이미지에 그대로 주면 레이아웃 박스와 보이는 돌의 자리가 Figma 와 같다.
 */
export const STONE_ASSETS = {
  /** 원석 (Figma `image` 의 원석 프레임 227.7×196.65. 사주 입력, 분석 중) */
  gem: { ...GEM_IMAGE, padding: '26.35% 23.14% 18.29% 22.69%' },
  /** 같은 원석을 박스에 더 크게 둔 Asset/원석 Size=L (228×196.9. 사주 결과) */
  gemLarge: { ...GEM_IMAGE, padding: '25% 20.47% 15.41% 19.88%' },
  /** 주춧돌 (Asset/돌 주춧돌 220×78) */
  foundation: {
    src: '/images/stone/foundation.webp',
    width: 512,
    height: 392,
    padding: '5.15% 32.12% 2.73% 31.97%',
  },
  /** 미션돌 (Asset/돌 미션돌 220×142) */
  mission: {
    src: '/images/stone/mission.webp',
    width: 224,
    height: 156,
    padding: '11.52% 16.36% 5.76% 15.76%',
  },
  /** 사주 결과 마지막 안내의 예시 돌탑 (Figma 11-14-1, 아래부터 신금·임수·나무) */
  guideMetal: { src: '/images/stone/guide-metal.webp', width: 357, height: 306, padding: '0' },
  guideWater: { src: '/images/stone/guide-water.webp', width: 324, height: 223, padding: '0' },
  guideWood: { src: '/images/stone/guide-wood.webp', width: 269, height: 193, padding: '0' },
} as const;
