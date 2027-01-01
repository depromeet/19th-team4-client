import { TermsList, TermsSection } from '@/shared/components/terms/terms-blocks';

export function WithdrawalGuide() {
  const email = 'depromeet-19th-team-4@googlegroups.com';
  const subject = encodeURIComponent('[모운] 계정 삭제 요청');
  const body = encodeURIComponent(
    '모운 계정과 기록의 삭제를 요청합니다.\r\n본인 확인 절차를 안내해 주세요.',
  );

  return (
    <>
      <p>사사십육이 운영하는 모운에서 계정과 기록을 삭제하는 방법을 안내합니다.</p>
      <TermsSection title="1. 계정 삭제 방법">
        <p>
          앱에서 마이페이지 &gt; 회원 탈퇴를 선택하거나 아래 버튼을 눌러 주세요. 로그인 후 확인
          창에서 ‘탈퇴하기’를 누르면 계정이 삭제됩니다.
        </p>
        <div className="flex flex-col gap-1 rounded-16 bg-background-card px-4 py-3.5">
          <p>로그인이 어려우신가요?</p>
          <a
            className="w-fit text-body-md-strong text-accent-normal underline underline-offset-4"
            href={`mailto:${email}?subject=${subject}&body=${body}`}
          >
            이메일로 삭제 요청하기
          </a>
          <p className="text-body-sm text-label-alternative">{email}</p>
        </div>
      </TermsSection>
      <TermsSection title="2. 처리 기간">
        <p>
          직접 탈퇴하면 계정이 즉시 삭제됩니다. 이메일로 요청하면 7일 이내에 요청을 확인하고 본인
          확인 절차를 안내해 드립니다.
        </p>
      </TermsSection>
      <TermsSection title="3. 삭제되는 정보">
        <TermsList
          items={[
            '계정 및 소셜 로그인 연결 정보',
            '이름, 성별, 생년월일, 태어난 시간과 사주 풀이 결과',
            '고민 분야, 소원, 오늘의 운세',
            '개운 미션, 실천 기록, 돌탑 기록',
          ]}
        />
        <p>삭제한 정보는 되살릴 수 없습니다.</p>
      </TermsSection>
      <TermsSection title="4. 보관되는 정보">
        <p>서비스 접속 기록은 통신비밀보호법에 따라 3개월간 보관한 뒤 파기합니다.</p>
      </TermsSection>
    </>
  );
}
