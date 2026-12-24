import { AlertCircle, Loader2 } from 'lucide-react';

export const AppStatus = ({ status }: { status: string }) => {
  const key = status.toLowerCase();
  const isTransitional = key === 'starting' || key === 'stopping';
  const color =
    key === 'running'
      ? 'bg-pop-2 text-pop-ink'
      : isTransitional
        ? 'bg-warning/15 text-warning'
        : key === 'error'
          ? 'bg-destructive/15 text-destructive'
          : 'bg-muted text-muted-foreground';

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}
    >
      {isTransitional ? (
        <Loader2 className="size-3 animate-spin" aria-hidden />
      ) : key === 'error' ? (
        <AlertCircle className="size-3" aria-hidden />
      ) : (
        <span
          className={`size-2 rounded-full bg-current ${key === 'running' ? 'motion-safe:animate-pulse' : ''}`}
          aria-hidden
        />
      )}
      <span className="first-letter:uppercase">{status}</span>
    </span>
  );
};
