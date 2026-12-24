import { Check, Loader2, X } from 'lucide-react';
import type { DeploymentStages, StageStatus } from '@/types/api';

// Deployment stage configuration
const DEPLOYMENT_STEPS = [
  { key: 'deployment' as const, label: 'Deployment' },
  { key: 'pod' as const, label: 'Container' },
  { key: 'service' as const, label: 'Network' },
  { key: 'ingress' as const, label: 'Routing' },
];

const isStageDone = (status: StageStatus) => status === 'ready' || status === 'running';

const StageDot = ({ status }: { status: StageStatus }) => {
  const base =
    'relative z-10 grid size-8 place-items-center rounded-full border-2 transition-colors duration-500';
  switch (status) {
    case 'ready':
    case 'running':
      return (
        <span className={`${base} border-pop-2 bg-pop-2 text-pop-ink`}>
          <Check className="size-4 motion-safe:animate-in motion-safe:zoom-in-50" aria-hidden />
        </span>
      );
    case 'creating':
      return (
        <span className={`${base} border-warning bg-card text-warning`}>
          <Loader2 className="size-4 animate-spin" aria-hidden />
        </span>
      );
    case 'error':
      return (
        <span className={`${base} border-destructive bg-destructive text-destructive-foreground`}>
          <X className="size-4" aria-hidden />
        </span>
      );
    case 'pending':
    default:
      return (
        <span className={`${base} border-border bg-card`}>
          <span className="size-2 rounded-full bg-muted-foreground/50" aria-hidden />
        </span>
      );
  }
};

// Deployment progress: the four stages in order, joined by segments that fill as each one is
// ready, plus the current status message
export const DeploymentProgress = ({
  stages,
  message,
}: {
  stages: DeploymentStages;
  message?: string;
}) => (
  <div>
    <ol className="flex">
      {DEPLOYMENT_STEPS.map((step, i) => (
        <li key={step.key} className="relative flex flex-1 flex-col items-center gap-2">
          {i > 0 && (
            <span
              className="absolute top-3.5 right-1/2 h-1 w-full overflow-hidden bg-border"
              aria-hidden
            >
              <span
                className={`block h-full origin-left bg-pop-2 transition-transform duration-700 ${
                  isStageDone(stages[DEPLOYMENT_STEPS[i - 1].key]) ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </span>
          )}
          <StageDot status={stages[step.key]} />
          <span
            className={`text-xs ${stages[step.key] === 'pending' ? 'text-muted-foreground' : 'font-medium'}`}
          >
            {step.label}
            <span className="sr-only">: {stages[step.key]}</span>
          </span>
        </li>
      ))}
    </ol>
    {message && (
      <p role="status" className="mt-4 text-center text-sm text-muted-foreground">
        {message}
      </p>
    )}
  </div>
);
