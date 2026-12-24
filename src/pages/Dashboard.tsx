import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import { useApps, useDashboard } from '@/hooks/use-api';
import type { User } from '@/types/api';
import { getAppIdentity } from '@/components/apps/app-identity';
import { AppStatus } from '@/components/apps/AppStatus';
import { AppTile } from '@/components/apps/AppTile';

// Helper function to convert role codes to display names
const getRoleDisplayName = (role?: string) => {
  switch (role) {
    case 'S': return 'Student';
    case 'T': return 'Teacher';
    case 'A': return 'Admin';
    case 'G': return 'Guest';
    case 'STUDENT': return 'Student';
    case 'TEACHER': return 'Teacher';
    case 'ADMIN': return 'Admin';
    case 'GUEST': return 'Guest';
    default: return 'User';
  }
};

export default function Dashboard() {
  const { user } = useAuthStore();
  const { data: dashboard, isLoading, error } = useDashboard();
  const { data: apps, isLoading: appsLoading, error: appsError } = useApps();

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'A';
  const isTeacher = user?.role === 'TEACHER' || user?.role === 'T';
  // Teachers and admins work in the shared folder, which has no quota: the backend
  // never updates storage_used for them.
  const isStaff = isAdmin || isTeacher;

  const runningCount = apps?.filter((app) => app.status === 'running').length ?? 0;
  const fileCount = dashboard?.total_files || 0;
  // The backend sends the quota with the user, but the shared User type doesn't list it
  const uploadLimit = (dashboard?.user as (User & { upload_limit?: number }) | undefined)?.upload_limit;
  const storagePercent =
    !isStaff && uploadLimit
      ? Math.min(100, ((dashboard?.storage_used || 0) / 1024 / 1024 / uploadLimit) * 100)
      : null;

  return (
    <div className="space-y-10 py-8 sm:py-12">
      <title>Dashboard | EasyTP</title>
      <div>
        <h1 className="text-3xl font-bold sm:text-4xl">Dashboard</h1>
        <p className="mt-3 text-muted-foreground">
          Signed in as <span className="break-all text-foreground">{user?.username}</span> (
          {getRoleDisplayName(user?.role).toLowerCase()})
        </p>
      </div>

      <section aria-labelledby="apps-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex items-baseline gap-3">
            <h2 id="apps-heading" className="text-xl font-bold">
              Apps
            </h2>
            {runningCount > 0 && (
              <p className="text-sm font-semibold tabular-nums text-highlight">
                {runningCount} running
              </p>
            )}
          </div>
          <Button asChild>
            <Link to="/apps">Go to apps</Link>
          </Button>
        </div>

        {appsLoading ? (
          <p role="status" className="py-6 text-sm text-muted-foreground">
            Loading apps...
          </p>
        ) : appsError ? (
          <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
            Couldn't load your apps. Reload the page to try again.
          </p>
        ) : !apps || apps.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Your account doesn't have access to any apps yet. Ask your administrator to add you to a
            group.
          </p>
        ) : (
          <ul className={`grid gap-4 sm:grid-cols-2 ${apps.length > 2 ? 'lg:grid-cols-3' : ''}`}>
            {apps.map((app, i) => (
              <li key={app.id}>
                <Link
                  to="/apps"
                  className="flex items-center gap-4 rounded-2xl border bg-card p-3 outline-none transition-colors hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <AppTile
                    name={app.name}
                    index={i}
                    isRunning={app.status === 'running'}
                    className="h-20 w-28 shrink-0 p-3"
                  />
                  <span className="min-w-0 space-y-2">
                    <span className="block font-semibold break-words">
                      {getAppIdentity(app.name, i).label}
                    </span>
                    <AppStatus status={app.status} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="files-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 id="files-heading" className="text-xl font-bold">
            {isStaff ? 'Shared folder' : 'Files'}
          </h2>
          <Button asChild variant="outline">
            <Link to="/files">Browse files</Link>
          </Button>
        </div>
        <Card className="gap-4 p-5" aria-busy={isLoading}>
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              Couldn't load your file usage. Reload the page to try again.
            </p>
          ) : (
            <p className="font-medium tabular-nums">
              {!dashboard
                ? 'Loading...'
                : fileCount === 0
                  ? 'No files yet'
                  : `${fileCount} file${fileCount === 1 ? '' : 's'}`}
              {storagePercent !== null && fileCount > 0 && (
                <span className="font-normal text-muted-foreground">
                  , {Math.round(storagePercent)}% of your storage used
                </span>
              )}
            </p>
          )}
          {storagePercent !== null && (
            <div
              role="progressbar"
              aria-label="Storage used"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(storagePercent)}
              className="h-2 overflow-hidden rounded-full bg-muted"
            >
              <div
                className={`h-full rounded-full ${
                  storagePercent >= 90
                    ? 'bg-destructive'
                    : storagePercent >= 70
                      ? 'bg-warning'
                      : 'bg-pop-1'
                }`}
                style={{ width: `${storagePercent}%` }}
              />
            </div>
          )}
          <p className="text-sm text-muted-foreground">
            {isStaff ? (
              <>
                Students can read these files, but not change them, from inside their apps at{' '}
                <code className="font-mono text-foreground">/data/readonly</code>.
              </>
            ) : (
              <>
                Your files are available inside your running apps at{' '}
                <code className="font-mono text-foreground">/data/myData</code>.
              </>
            )}
          </p>
        </Card>
      </section>

      {isAdmin && (
        <section
          aria-labelledby="activity-heading"
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t pt-8"
        >
          <div>
            <h2 id="activity-heading" className="text-xl font-bold">
              User activity
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Sign-ins, app starts and stops, and file changes for all users.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to="/admin/activities">View log</Link>
          </Button>
        </section>
      )}
    </div>
  );
}
