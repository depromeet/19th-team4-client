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
    expect(fresh.readFlowDraft()).toEqual({ readingId: 'reading-1', wish: undefined });
  });

  it('저장소에 쓸 수 없어도 메모리 값으로 이어진다', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('QuotaExceededError');
    });
    updateFlowDraft({ readingId: 'reading-2' });
    expect(readFlowDraft().readingId).toBe('reading-2');
  });
});
