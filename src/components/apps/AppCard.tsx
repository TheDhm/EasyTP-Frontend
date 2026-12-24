import { useState } from 'react';
import { Check, Copy, ExternalLink, Loader2, Play, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { App } from '@/types/api';
import { getAppIdentity } from './app-identity';
import { AppStatus } from './AppStatus';
import { AppTile } from './AppTile';
import { DeploymentProgress } from './DeploymentProgress';

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Could not copy text: ', err);
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={copy}
      className="size-8"
      title="Copy password"
      aria-label={copied ? 'Password copied' : 'Copy password'}
    >
      {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
    </Button>
  );
};

interface AppCardProps {
  app: App;
  /** Position in the list: picks the colour of apps without their own */
  index: number;
  /** Backend ready and the warming-up delay has passed */
  isFullyReady: boolean;
  /** Backend ready, still inside the warming-up delay */
  isWarmingUp: boolean;
  /** Left out by the landing page demo, whose links go nowhere */
  launchUrl?: string;
  onStart?: () => void;
  onStop?: () => void;
  /** A start or stop request for this app is in flight */
  isStarting?: boolean;
  isStopping?: boolean;
  /** A start or stop request for any app is in flight */
  startDisabled?: boolean;
  stopDisabled?: boolean;
}

// One app on the Apps page. Presentational: the page owns the requests and timers, and the
// landing page demo renders this same card with scripted data.
export function AppCard({
  app,
  index,
  isFullyReady,
  isWarmingUp,
  launchUrl,
  onStart,
  onStop,
  isStarting = false,
  isStopping = false,
  startDisabled = false,
  stopDisabled = false,
}: AppCardProps) {
  const { label } = getAppIdentity(app.name, index);
  const isRunning = app.status === 'running';

  return (
    <Card
      role="group"
      aria-label={label}
      className="gap-5 p-3"
    >
      <AppTile name={app.name} index={index} isRunning={isRunning} />

      <div className="flex flex-col gap-5 px-2 pb-2">
        <div className="flex items-start justify-between gap-3">
          <h2 className="min-w-0 text-xl font-bold break-words">{label}</h2>
          <AppStatus status={app.status} />
        </div>

        {app.status === 'starting' && app.stages && (
          <DeploymentProgress stages={app.stages} message={app.message} />
        )}

        {app.status === 'error' && app.message && (
          <p className="text-sm text-destructive">{app.message}</p>
        )}

        {/* Backend is ready but the connection is still warming up */}
        {isRunning &&
          isWarmingUp &&
          (app.stages ? (
            <DeploymentProgress
              stages={app.stages}
              message="Warming up the connection..."
            />
          ) : (
            <p role="status" className="text-sm text-muted-foreground">
              Warming up the connection...
            </p>
          ))}

        {/* Connection details: only when fully ready (all stages + warming up complete) */}
        {isFullyReady && app.novnc_url && app.vnc_pass && (
          <div className="rounded-xl border bg-muted p-4 text-sm">
            <dl className="space-y-3">
              <div>
                <dt className="text-xs text-muted-foreground">Address</dt>
                <dd>
                  <a
                    href={launchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate rounded-sm font-mono text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {app.novnc_url}
                  </a>
                </dd>
              </div>

              {/* Selkies/WebRTC apps authenticate with HTTP basic auth; the username is the
                  user's own username (matches SELKIES_BASIC_AUTH_USER set by the backend) */}
              {app.app_type === 'webrtc' && app.vnc_user && (
                <div>
                  <dt className="text-xs text-muted-foreground">Username</dt>
                  <dd className="font-mono break-all">{app.vnc_user}</dd>
                </div>
              )}

              {/* VNC password, or Selkies basic-auth password for WebRTC apps */}
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">
                    {app.app_type === 'webrtc' ? 'Password' : 'VNC password'}
                  </dt>
                  <dd className="font-mono break-all">{app.vnc_pass}</dd>
                </div>
                <CopyButton text={app.vnc_pass} />
              </div>
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">
              {app.app_type === 'webrtc'
                ? 'Your browser asks for this username and password when you open the app.'
                : 'The link already includes the password.'}
            </p>
          </div>
        )}

        {isRunning ? (
          <div className="flex gap-2">
            {/* Only offered once the app is fully ready (including warming up) */}
            {isFullyReady && app.novnc_url && (
              <Button asChild size="lg" className="flex-1">
                <a href={launchUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-4" />
                  Open
                </a>
              </Button>
            )}
            <Button
              variant="destructive-outline"
              size="lg"
              onClick={onStop}
              disabled={stopDisabled}
              className="flex-1"
            >
              {isStopping ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Square className="size-4" />
              )}
              Stop
            </Button>
          </div>
        ) : (
          <Button
            size="lg"
            onClick={onStart}
            disabled={
              startDisabled ||
              ['starting', 'stopping'].includes(app.status.toLowerCase())
            }
            className="w-full"
          >
            {isStarting ||
            app.status.toLowerCase() === 'starting' ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Play className="size-4 fill-current" />
            )}
            Start
          </Button>
        )}
      </div>
    </Card>
  );
}
