import { cn } from '@/lib/utils';

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-[0.12em] font-display text-xl font-extrabold tracking-tight',
        className
      )}
    >
      Easy
      <span className="-rotate-3 rounded-[0.35em] bg-pop-1 px-[0.28em] py-[0.06em] text-pop-ink">
        TP
      </span>
    </span>
  );
}
