import type { ReactNode } from 'react';

// The plain list the student panel is made of: what it is on the left, the answer on the right.

export const Rows = ({ children }: { children: ReactNode }) => <dl className="divide-y divide-slate-200/80">{children}</dl>;

export const Row = ({ label, children }: { label: ReactNode; children: ReactNode }) => (
  <div className="flex min-h-[3.25rem] items-center justify-between gap-6 py-2">
    <dt className="shrink-0 text-slate-600">{label}</dt>
    <dd className="min-w-0 text-right font-medium text-slate-900 [overflow-wrap:anywhere]">{children}</dd>
  </div>
);

export const Group = ({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) => (
  <section aria-label={title}>
    <div className="flex min-h-10 items-center justify-between gap-3">
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      {action}
    </div>
    {children}
  </section>
);

export const Nothing = ({ children }: { children: ReactNode }) => <p className="rounded-2xl bg-slate-50 px-4 py-8 text-center text-slate-600">{children}</p>;
