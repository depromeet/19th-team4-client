// 마이페이지 정적 경로 생성과 로그인 후 복귀 주소 검증에 함께 쓴다.
export const MY_SECTIONS = [
  { section: 'profile', title: '사주 정보 수정' },
  { section: 'account', title: '로그인 정보' },
  { section: 'notices', title: '공지사항' },
  { section: 'inquiry', title: '문의하기' },
  { section: 'policy', title: '약관 및 정책' },
] as const;

export const ACCOUNT_DIALOGS = ['logout', 'withdraw'] as const;
export const WITHDRAWAL_PATH = '/my?dialog=withdraw';
