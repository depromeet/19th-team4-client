import { clearFlowDraft, readFlowDraft, updateFlowDraft } from './flow-draft';

describe('flowDraft', () => {
  beforeEach(() => {
    clearFlowDraft();
    vi.restoreAllMocks();
  });

  it('잘못된 필드만 버리고 나머지는 살린다', async () => {
    window.sessionStorage.setItem(
      'flow-draft',
      JSON.stringify({ readingId: 'reading-1', wish: { text: '가'.repeat(21) } }),
    );
    vi.resetModules();
    const fresh = await import('./flow-draft');
    expect(fresh.readFlowDraft()).toEqual({ requestKey: 'reading-1', wish: undefined });
  });

  it('이전 초안의 프로필과 분석·소원 선택을 복원한다', async () => {
    sessionStorage.setItem(
      'flow-draft',
      JSON.stringify({
        profile: {
          name: '하늘',
          gender: 'FEMALE',
          birth: { date: '2001-01-18', time: null, calendar: 'LUNAR' },
        },
        readingId: 'reading-1',
        analysisTopic: 'MONEY',
        analysisSubmitted: true,
        wish: { readingId: 'reading-1', text: '취업하기', suggestionId: 'wish-1' },
      }),
    );
    vi.resetModules();
    const fresh = await import('./flow-draft');
    expect(fresh.readFlowDraft()).toMatchObject({
      profile: { name: '하늘', birthDate: '2001-01-18', birthTime: null, calendarType: 'LUNAR' },
      requestKey: 'reading-1',
      concernCategory: 'WEALTH',
      submitted: true,
      wish: { requestKey: 'reading-1', content: '취업하기', source: 'suggestion' },
    });
  });

  it('다시 읽을 때 버려질 값은 쓸 때부터 버린다', () => {
    updateFlowDraft({
      requestKey: 'reading-1',
      wish: { requestKey: 'reading-1', content: '가'.repeat(19), source: 'suggestion' },
    });
    expect(readFlowDraft()).toEqual({ requestKey: 'reading-1', wish: undefined });
    expect(sessionStorage.getItem('flow-draft')).toBe('{"requestKey":"reading-1"}');
  });

  it('저장소에 쓸 수 없어도 메모리 값으로 이어진다', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('QuotaExceededError');
    });
    updateFlowDraft({ requestKey: 'reading-2' });
    expect(readFlowDraft().requestKey).toBe('reading-2');
  });
});
