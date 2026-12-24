import { useState, useEffect, useRef } from 'react';
import { AppCard } from '@/components/apps/AppCard';
import { AppGrid } from '@/components/apps/AppGrid';
import { AppsHeading } from '@/components/apps/AppsHeading';
import { Card } from '@/components/ui/card';
import { useApps, useStartApp, useStopApp } from '@/hooks/use-api';
import type { App } from '@/types/api';
import { Loader2 } from 'lucide-react';

// Warming up delay in ms after all stages are ready (for Cloudflare propagation)
const WARMING_UP_DELAY_MS = 1500;

export default function Apps() {
  const { data: apps, isLoading, error } = useApps();
  const startAppMutation = useStartApp();
  const stopAppMutation = useStopApp();

  // Track which apps have completed warming up (after ready=true + delay)
  const [warmedUpApps, setWarmedUpApps] = useState<Set<string>>(new Set());
  // Track when each app became ready (to calculate warming up timer)
  const readyTimestamps = useRef<Map<string, number>>(new Map());

  // Handle warming up delay when apps become ready
  useEffect(() => {
    if (!apps) return;

    apps.forEach((app) => {
      const isReady = app.status === 'running' && app.ready;
      const isWarmedUp = warmedUpApps.has(app.id);
      const hasTimestamp = readyTimestamps.current.has(app.id);

      if (isReady && !isWarmedUp && !hasTimestamp) {
        // App just became ready - record timestamp and start timer
        readyTimestamps.current.set(app.id, Date.now());

        setTimeout(() => {
          setWarmedUpApps((prev) => new Set(prev).add(app.id));
        }, WARMING_UP_DELAY_MS);
      } else if (!isReady && (isWarmedUp || hasTimestamp)) {
        // App is no longer ready - clear warming up state
        readyTimestamps.current.delete(app.id);
        setWarmedUpApps((prev) => {
          const next = new Set(prev);
          next.delete(app.id);
          return next;
        });
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apps]);

  const handleStartApp = (appId: string) => {
    startAppMutation.mutate(appId);
  };

  const handleStopApp = (appId: string) => {
    stopAppMutation.mutate(appId);
  };

  // Check if an app is fully ready (backend ready + warming up complete)
  const isAppFullyReady = (appId: string, backendReady: boolean | undefined) => {
    return backendReady && warmedUpApps.has(appId);
  };

  // Check if an app is in warming up state
  const isAppWarmingUp = (appId: string, backendReady: boolean | undefined) => {
    return backendReady && !warmedUpApps.has(appId);
  };

  // Build VNC URL with full parameters for direct connection
  const buildVncUrl = (novncUrl: string, vncPassword: string) => {
    // Settings go in the fragment (#), which noVNC reads just like the query string
    // but which browsers never send: the password stays out of proxy and server logs.
    return `${novncUrl}/vnc.html#password=${vncPassword}&path=vnc&autoconnect=true&resize=remote&reconnect=true&show_dot=true`;
  };

  // Build the launch URL for an app, branching on its streaming type.
  // WebRTC (Selkies) apps serve their own UI at the root and have no /vnc.html, so we open
  // the bare URL and let the browser's HTTP basic-auth prompt collect the credentials.
  const buildLaunchUrl = (app: App) => {
    if (!app.novnc_url) return '#';
    if (app.app_type === 'webrtc') return app.novnc_url;
    return app.vnc_pass ? buildVncUrl(app.novnc_url, app.vnc_pass) : app.novnc_url;
  };

  const mutationError = startAppMutation.error || stopAppMutation.error;

  return (
    <div className="space-y-8 py-8 sm:py-12">
      <title>Apps | EasyTP</title>
      <AppsHeading apps={apps} />

      {mutationError && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {mutationError.message}
        </p>
      )}

      {isLoading ? (
        <div role="status" className="flex items-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-primary" aria-hidden />
          Loading apps...
        </div>
      ) : error ? (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Couldn't load your apps. Reload the page to try again.
        </p>
      ) : !apps || apps.length === 0 ? (
        <Card className="gap-2 p-8">
          <h2 className="text-xl font-bold">No apps available</h2>
          <p className="text-sm text-muted-foreground">
            Your account doesn't have access to any apps yet. Ask your administrator to add you to
            a group.
          </p>
        </Card>
      ) : (
        <AppGrid count={apps.length}>
          {apps.map((app, i) => {
            const isRunning = app.status === 'running';

            return (
              <AppCard
                key={app.id}
                app={app}
                index={i}
                isFullyReady={Boolean(isRunning && isAppFullyReady(app.id, app.ready))}
                isWarmingUp={Boolean(isRunning && isAppWarmingUp(app.id, app.ready))}
                launchUrl={buildLaunchUrl(app)}
                onStart={() => handleStartApp(app.id)}
                onStop={() => handleStopApp(app.id)}
                isStarting={startAppMutation.isPending && startAppMutation.variables === app.id}
                isStopping={stopAppMutation.isPending && stopAppMutation.variables === app.id}
                startDisabled={startAppMutation.isPending}
                stopDisabled={stopAppMutation.isPending}
              />
            );
          })}
        </AppGrid>
      )}
    </div>
  );
}
