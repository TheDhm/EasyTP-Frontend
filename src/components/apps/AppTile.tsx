import { cn } from '@/lib/utils';
import { getAppIdentity } from './app-identity';

// An app's picture: tinted when it is off, full colour when it is running. Apps without a
// drawing get their initial.
export function AppTile({
  name,
  index,
  isRunning,
  className,
}: {
  name: string;
  index: number;
  isRunning: boolean;
  className?: string;
}) {
  const { label, Art, color } = getAppIdentity(name, index);

  return (
    <div
      className={cn(
        'grid h-36 place-items-center overflow-hidden rounded-xl p-5 transition-colors duration-700 select-none',
        isRunning ? color.on : color.off,
        className
      )}
      aria-hidden
    >
      {Art ? (
        <Art className="h-full max-h-full w-full min-h-0" />
      ) : (
        <span className="font-display text-6xl font-bold">{label.charAt(0)}</span>
      )}
    </div>
  );
}
