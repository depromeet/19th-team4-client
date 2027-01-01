import { balanceLines } from '@/features/milestone/utils/wish-lines';

describe('balanceLines', () => {
  it('짧은 소원도 단어 단위로 두 줄에 고르게 나눈다', () => {
    expect(balanceLines('올해 안에 취뽀하기', 176)).toEqual(['올해 안에', '취뽀하기']);
  });

  it('18자 소원은 두 줄에 들어가면 두 줄로 나눈다', () => {
    expect(balanceLines('올해 안에 원하는 회사에 합격하기', 176)).toEqual([
      '올해 안에 원하는',
      '회사에 합격하기',
    ]);
  });

  it('두 줄에 들어가지 않으면 세 줄로 나누고, 단어 중간에서는 끊지 않는다', () => {
    const lines = balanceLines('꼭꼭꼭꼭꼭꼭 꼭꼭꼭꼭꼭꼭 꼭꼭꼭꼭꼭꼭', 176);
    expect(lines).toEqual(['꼭꼭꼭꼭꼭꼭', '꼭꼭꼭꼭꼭꼭', '꼭꼭꼭꼭꼭꼭']);
  });

  it('한 단어는 그대로 두고, 공백은 정리한다', () => {
    expect(balanceLines('합격', 176)).toEqual(['합격']);
    expect(balanceLines('  올해   합격  ', 176)).toEqual(['올해', '합격']);
  });

  it('실제 글자 폭을 재는 함수를 받을 수 있다', () => {
    const measure = (line: string) => line.length * 10;
    expect(balanceLines('a bb ccc dddd', 70, measure)).toEqual(['a bb', 'ccc', 'dddd']);
  });
});
