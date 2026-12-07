import type { ReactNode } from 'react';

export function Eyebrow({ index, children }: { index: string; children: ReactNode }) {
  return (
    <p className="mb-6 flex items-center gap-3 font-body text-sm font-medium text-bone/60">
      <span className="inline-block size-2 bg-ember" aria-hidden="true" />
      <span className="tabular-nums text-ember" dir="ltr">
        {index}
      </span>
      <span className="h-px w-8 bg-bone/25" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
