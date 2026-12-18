import { type RefObject, useEffect, useState } from 'react';

export function useActiveSection(containerRef: RefObject<HTMLElement | null>) {
  const [position, setPosition] = useState({ count: 0, index: 0, hideBar: true });

  useEffect(() => {
    const sections = Array.from(
      containerRef.current?.querySelectorAll(':scope > [data-section]') ?? [],
    );
    let observer: IntersectionObserver | undefined;

    function observe() {
      observer?.disconnect();
      const height = window.innerHeight;
      // 페이지가 모두 화면 한 장 높이라 가운데를 기준선으로 쓴다.
      const line = Math.floor(height / 2);
      const visible = new Set<Element>();
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) visible.add(entry.target);
            else visible.delete(entry.target);
          }
          const index = sections.findLastIndex((section) => visible.has(section));
          if (index === -1) return;
          const hideBar = sections[index]!.getAttribute('data-section') === 'hide-bar';
          setPosition({ count: sections.length, index, hideBar });
        },
        { rootMargin: `-${line}px 0px -${Math.max(0, height - line - 1)}px 0px` },
      );
      for (const section of sections) observer.observe(section);
    }

    observe();
    window.addEventListener('resize', observe);
    return () => {
      window.removeEventListener('resize', observe);
      observer?.disconnect();
    };
  }, [containerRef]);

  return position;
}
