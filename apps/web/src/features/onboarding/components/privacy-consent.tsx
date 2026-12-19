import { TermsList, TermsSection } from '@/features/onboarding/components/terms-blocks';

const COLLECTED_ITEMS = [
  {
    when: '회원가입 시',
    items:
      '소셜 로그인 계정 식별값(카카오, 애플, 네이버), 이메일 주소(소셜 계정에서 제공하는 경우)',
  },
  { when: '사주 풀이 시', items: '이름(닉네임), 성별, 생년월일, 양력·음력 구분, 태어난 시간' },
  { when: '서비스 이용 시', items: '고민 분야, 소원, 개운 미션 수행 여부, 실천 기록, 돌탑 기록' },
  {
    when: '자동으로 수집되는 정보',
    items: '기기 정보(OS 종류, 앱 버전), 알림 수신을 위한 기기 토큰, 서비스 이용 기록, 접속 기록',
  },
];

export function PrivacyConsent() {
  return (
    <>
      <p>
        사사십육 (이하 &apos;모운&apos;)는 사주 풀이와 개운 미션 서비스를 제공하기 위해 아래와 같이
        개인정보를 수집·이용합니다. 내용을 확인하신 후 동의해 주세요.
      </p>
      <TermsSection title="1. 수집하는 개인정보 항목">
        <dl className="divide-y divide-line-normal rounded-16 bg-background-card px-5 py-1">
          {COLLECTED_ITEMS.map(({ when, items }) => (
            <div key={when} className="flex flex-col gap-1 py-3.5">
              <dt className="text-body-sm text-label-assistive">{when}</dt>
              <dd>{items}</dd>
            </div>
          ))}
        </dl>
      </TermsSection>
      <TermsSection title="2. 수집·이용 목적">
        <TermsList
          items={[
            '회원 식별, 가입 및 로그인 관리',
            '사주 풀이 결과 제공 및 고민 분야별 맞춤 해석 제공',
            '소원 추천, 오늘의 운세 및 개운 미션 추천',
            '돌탑, 실천 기록 등 이용자가 남긴 기록의 저장과 조회',
            '아침 운세, 저녁 기록 알림 발송',
            '서비스 이용 통계 분석 및 품질 개선, 문의 응대',
          ]}
        />
      </TermsSection>
      <TermsSection title="3. 보유 및 이용 기간">
        <p>
          회원 탈퇴 시까지 보유하며, 탈퇴하면 지체 없이 파기합니다. 다만 관계 법령에 따라 보관해야
          하는 정보는 해당 법령이 정한 기간 동안 보관합니다.
        </p>
        <TermsList items={['서비스 접속 기록: 3개월 (통신비밀보호법)']} />
      </TermsSection>
      <TermsSection title="4. 동의를 거부할 권리">
        <p>
          개인정보 수집·이용 동의를 거부하실 수 있습니다. 다만 위 항목은 서비스 제공에 꼭 필요한
          정보로, 동의하지 않으면 회원가입과 서비스 이용이 어렵습니다.
        </p>
      </TermsSection>
      <TermsSection title="5. 민감한 정보에 대한 안내">
        <p>
          모운은 건강, 신념 등 민감한 정보를 따로 수집하지 않습니다. 소원과 실천 기록은 이용자가
          자유롭게 입력하는 칸이므로, 민감한 개인정보는 입력하지 않도록 주의해 주세요.
        </p>
      </TermsSection>
    </>
  );
}
