import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function AppGrid({ count, children }: { count: number; children: ReactNode }) {
  return (
    <div
      className={cn('grid grid-cols-1 items-start gap-5 md:grid-cols-2', count > 2 && 'lg:grid-cols-3')}
    >
      {children}
    </div>
  );
}
