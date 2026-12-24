import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AppWindow,
  ArrowUpRight,
  Box,
  Cloud,
  type LucideIcon,
  Server,
  Split,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CircuitArt, PinballArt } from '@/components/apps/AppArt';
import { Demo } from '@/components/landing/Demo';
import { Header } from '@/components/layout/Header';
import { Wordmark } from '@/components/layout/Wordmark';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import { apiClient } from '@/lib/api';

const GITHUB = 'https://github.com/TheDhm';

// Every statement below describes something in EasyTP-Backend or EasyTP-Infra.
// If it changes there, change it here.

interface Hop {
  icon: LucideIcon;
  name: string;
  detail: string;
  yours?: boolean;
}

const outside: Hop[] = [
  { icon: AppWindow, name: 'Browser', detail: 'You press Start.' },
  { icon: Cloud, name: 'Cloudflare', detail: 'Receives the request first.' },
];

const cluster: Hop[] = [
  {
    icon: Split,
    name: 'Traefik',
    detail: "Only accepts connections that carry Cloudflare's client certificate.",
  },
  {
    icon: Server,
    name: 'Django',
    detail: 'Checks that you have access to the app, then creates the pod and its address.',
  },
  {
    icon: Box,
    name: 'Your pod',
    detail: 'Runs the app. Its desktop opens in a new tab.',
    yours: true,
  },
];

const facts = [
  {
    term: 'Your files persist',
    detail:
      'Your folder is mounted at /data/myData in every app you open, and what you save there is kept after the session ends. Guest files are deleted when the guest signs out.',
  },
  {
    term: 'Cleanup',
    detail:
      'When a session ends, a Kubernetes Job deletes the Deployment, Service and Ingress that were created for it.',
  },
  {
    term: 'Streaming',
    detail:
      'Apps use noVNC by default. Ones that need smoother video can use WebRTC through Selkies, relayed by Cloudflare.',
  },
  {
    term: 'Network isolation',
    detail: 'Apps can reach the internet but not the rest of the cluster.',
  },
];

const apps = [
  {
    name: 'Logisim',
    detail: 'Draw digital circuits and simulate them. EasyTP has version 2.7.1.',
    dockerfile: `${GITHUB}/EasyTP-Backend/tree/main/dockerfiles/logisim`,
    art: CircuitArt,
    className: 'md:col-span-3',
    color: 'bg-pop-2',
  },
  {
    name: 'Space Cadet Pinball',
    detail: 'The pinball game that came with older versions of Windows.',
    dockerfile: `${GITHUB}/EasyTP-Backend/tree/main/dockerfiles/pinball`,
    art: PinballArt,
    className: 'md:col-span-2',
    color: 'bg-pop-4',
  },
];

const repos = [
  { name: 'EasyTP-Frontend', detail: 'This site, written in React and TypeScript.' },
  {
    name: 'EasyTP-Backend',
    detail: 'The Django REST API, the code that starts and stops apps, and their Dockerfiles.',
  },
  { name: 'EasyTP-Infra', detail: 'The Kubernetes manifests for the cluster, applied by Flux.' },
];

const focusRing =
  'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background';
const heading = 'text-3xl font-bold sm:text-4xl';

function HopItem({ hop: { icon: Icon, name, detail, yours }, last }: { hop: Hop; last?: boolean }) {
  return (
    <li className="relative flex gap-4 pb-8 last:pb-0 md:flex-col md:pr-6 md:pb-0">
      {/* Line to the next hop: down on phones, across on wider screens */}
      {!last && (
        <span
          aria-hidden
          className="absolute top-14 bottom-2 left-6 w-px bg-input md:top-6 md:right-3 md:bottom-auto md:left-15 md:h-px md:w-auto"
        />
      )}
      <span
        className={cn(
          'grid size-12 shrink-0 place-items-center rounded-lg border border-input bg-card',
          yours && 'border-transparent bg-pop-1 text-pop-ink'
        )}
      >
        <Icon className="size-6" aria-hidden />
      </span>
      <div>
        <h3 className="font-semibold">{name}</h3>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">{detail}</p>
      </div>
    </li>
  );
}

export default function Landing() {
  const { isAuthenticated } = useAuthStore();

  // Call backend API to log landing page visit
  useEffect(() => {
    apiClient.getLanding().catch(console.error);
  }, []);

  return (
    <>
      <title>EasyTP: lab software in your browser</title>
      <Header />
      <main className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <section className="pt-12 pb-20 sm:pt-20 sm:pb-28">
          <div className="grid items-end gap-x-12 gap-y-7 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <h1 className="text-[clamp(2.35rem,6.4vw,4.5rem)] leading-[1.04] font-bold tracking-[-0.04em] text-balance">
              Lab software that opens in a browser tab
            </h1>
            <div className="space-y-6">
              <p className="max-w-lg text-lg text-pretty text-muted-foreground">
                EasyTP runs the programs on a server and shows you their desktop, so you don't
                install anything. TP is short for <i lang="fr">travaux pratiques</i>, French for lab
                work.
              </p>
              <div className="flex flex-wrap gap-3">
                {isAuthenticated ? (
                  <>
                    <Button asChild size="lg" className="shadow-glow">
                      <Link to="/apps">Open your apps</Link>
                    </Button>
                    <Button asChild size="lg" variant="outline">
                      <Link to="/dashboard">Go to dashboard</Link>
                    </Button>
                  </>
                ) : (
                  <>
                    <Button asChild size="lg" className="shadow-glow">
                      <Link to="/login?guest=true">Continue as guest</Link>
                    </Button>
                    <Button asChild size="lg" variant="outline">
                      <Link to="/login">Sign in</Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="mt-12 sm:mt-16">
            <Demo />
          </div>
        </section>

        <section id="how-it-works" className="border-t py-16 sm:py-24">
          <h2 className={heading}>How an app starts</h2>
          <p className="mt-4 max-w-2xl text-lg text-pretty text-muted-foreground">
            Each app you start runs in its own container, on a cluster that uses k3s, a small
            Kubernetes distribution.
          </p>

          <ol className="mt-12 md:mt-20 md:grid md:grid-cols-[1fr_1fr_3.4fr]">
            {outside.map((hop) => (
              <HopItem key={hop.name} hop={hop} />
            ))}
            <li className="relative -mx-3 rounded-2xl border border-dashed border-input px-3 pt-8 pb-6 md:mx-0 md:-mt-8 md:-mb-6 md:px-6">
              <span className="absolute -top-3 left-4 bg-background px-2 text-sm text-muted-foreground md:left-5">
                k3s on Hetzner Cloud
              </span>
              <ol className="md:grid md:grid-cols-3">
                {cluster.map((hop) => (
                  <HopItem key={hop.name} hop={hop} last={hop.yours} />
                ))}
              </ol>
            </li>
          </ol>

          <div className="mt-20 grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className="flex flex-col self-start rounded-2xl bg-pop-1 p-6 text-pop-ink sm:p-8">
              <h3 className="text-2xl font-bold">Its own hostname</h3>
              <p className="mt-3 text-pretty">
                Your username and the app's name make up the address. The password changes every time
                you start the app.
              </p>
              <p className="mt-10 border-t border-pop-ink/25 pt-4 font-mono text-sm font-medium wrap-anywhere">
                student1-logisim.melekabderrahmane.com
              </p>
            </div>
            <dl className="divide-y">
              {facts.map(({ term, detail }) => (
                <div
                  key={term}
                  className="grid gap-x-6 gap-y-1 py-5 first:pt-0 last:pb-0 sm:grid-cols-[10.5rem_1fr]"
                >
                  <dt className="font-semibold">{term}</dt>
                  <dd className="text-pretty text-muted-foreground">{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="apps" className="border-t py-16 sm:py-24">
          <h2 className={heading}>Apps</h2>
          <p className="mt-4 max-w-2xl text-lg text-pretty text-muted-foreground">
            Each one is a small Linux desktop in a container image. Students and guests see the apps
            assigned to their group.
          </p>
          <ul className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-5">
            {apps.map(({ name, detail, dockerfile, art: Art, className, color }) => (
              <li key={name} className={className}>
                <div className={cn('rounded-2xl p-8 text-pop-ink', color)}>
                  <Art className="h-36 w-full sm:h-48" />
                </div>
                <h3 className="mt-5 text-xl font-bold">{name}</h3>
                <p className="mt-1 text-pretty text-muted-foreground">{detail}</p>
                <a
                  href={dockerfile}
                  aria-label={`${name} Dockerfile`}
                  className={cn(
                    'mt-2 inline-flex items-center gap-1 rounded-sm font-medium text-primary underline-offset-4 hover:underline',
                    focusRing
                  )}
                >
                  Dockerfile <ArrowUpRight className="size-4" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="source" className="border-t py-16 sm:py-24">
          <h2 className={heading}>Source code</h2>
          <ul className="mt-8 divide-y border-y">
            {repos.map(({ name, detail }) => (
              <li key={name}>
                <a
                  href={`${GITHUB}/${name}`}
                  className={cn(
                    'group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 rounded-sm py-5 md:grid-cols-[14rem_1fr_auto]',
                    focusRing
                  )}
                >
                  <h3 className="font-mono text-base font-medium tracking-normal underline-offset-4 group-hover:text-primary group-hover:underline">
                    {name}
                  </h3>
                  <p className="text-pretty text-muted-foreground max-md:row-start-2">{detail}</p>
                  <ArrowUpRight
                    className="size-5 text-muted-foreground group-hover:text-primary"
                    aria-hidden
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-12 gap-y-4 px-4 py-8 sm:px-6">
          <Wordmark />
          <p className="text-sm text-muted-foreground">Made by Abderrahmane Melek.</p>
        </div>
      </footer>
    </>
  );
}
