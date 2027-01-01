/** 약관 조항: 제목과 본문 */
export function TermsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="text-title-sm text-label-strong">{title}</h2>
      {children}
    </section>
  );
}

/** 번호(ordered) 또는 점 목록 */
export function TermsList({ items, ordered }: { items: readonly string[]; ordered?: boolean }) {
  const List = ordered ? 'ol' : 'ul';
  return (
    <List className="flex flex-col gap-1.5">
      {items.map((item, index) => (
        <li key={item} className="flex gap-1.5">
          <span aria-hidden className="w-4 shrink-0">
            {ordered ? `${index + 1}.` : '·'}
          </span>
          <span className="min-w-0 flex-1">{item}</span>
        </li>
      ))}
    </List>
  );
}
