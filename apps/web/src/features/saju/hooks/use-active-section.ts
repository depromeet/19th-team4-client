import { type RefObject, useEffect, useState } from 'react';

export function useActiveSection(containerRef: RefObject<HTMLElement | null>) {
  const [position, setPosition] = useState({ count: 0, index: 0 });

  useEffect(() => {
    const sections = Array.from(
      containerRef.current?.querySelectorAll(':scope > [data-section]') ?? [],
    );
    let observer: IntersectionObserver | undefined;

    function observe() {
      observer?.disconnect();
      const height = window.innerHeight;
      // 화면이 길어도 짧은 마지막 장이 기준선에 닿도록 한다.
      const line = Math.max(Math.floor(height / 2), height - 320);
      const visible = new Set<Element>();
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) visible.add(entry.target);
            else visible.delete(entry.target);
          }
          const index = sections.findLastIndex((section) => visible.has(section));
          if (index !== -1) setPosition({ count: sections.length, index });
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
