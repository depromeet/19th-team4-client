import type { ReactNode } from 'react';

export function Examples({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-[46rem] space-y-5">
      <h1 className="text-display">{title}</h1>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </main>
  );
}

export function Example({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="rounded-16 border-line-outline min-w-0 space-y-3 border p-3.5">
      <h2 className="text-caption text-label-alternative font-semibold">{label}</h2>
      {children}
    </section>
  );
}
