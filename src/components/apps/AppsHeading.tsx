import type { App } from '@/types/api';

export function AppsHeading({ apps }: { apps?: App[] }) {
  const runningCount = apps?.filter((app) => app.status === 'running').length ?? 0;
  const transitionalCount =
    apps?.filter((app) => ['starting', 'stopping'].includes(app.status.toLowerCase())).length ?? 0;

  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div>
        <h1 className="text-3xl font-bold sm:text-4xl">Apps</h1>
        <p className="mt-3 max-w-prose text-muted-foreground">
          Apps open in a new browser tab. Each session has a time limit and stops automatically when
          it runs out.
        </p>
      </div>
      {apps && apps.length > 0 && (
        <p className="text-sm tabular-nums text-muted-foreground">
          <span className={runningCount > 0 ? 'font-semibold text-highlight' : ''}>
            {runningCount} of {apps.length} running
          </span>
          {transitionalCount > 0 && `, ${transitionalCount} starting or stopping`}
        </p>
      )}
    </div>
  );
}
