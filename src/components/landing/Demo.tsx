import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { LogOut, Menu, Moon, MousePointer2, Pause, Play, Sun } from 'lucide-react';
import { AppCard } from '@/components/apps/AppCard';
import { AppGrid } from '@/components/apps/AppGrid';
import { AppsHeading } from '@/components/apps/AppsHeading';
import { Wordmark } from '@/components/layout/Wordmark';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { App, DeploymentStages, StageStatus } from '@/types/api';
import { LogisimDesktop } from './LogisimDesktop';
import './demo.css';

// Record the walkthrough, save it as public/demo.mp4, then set this to '/demo.mp4'.
const DEMO_VIDEO: string | null = null;

const captions = ['Pick an app', 'Press Start', 'It opens in a new tab'];

const stages = (
  deployment: StageStatus,
  pod: StageStatus,
  service: StageStatus,
  ingress: StageStatus
): DeploymentStages => ({ deployment, pod, service, ingress });

type Target = 'rest' | 'start' | 'open' | 'pin';

interface Step {
  ms: number;
  caption: 0 | 1 | 2;
  target: Target;
  /** What the API would return for Logisim at this point */
  logisim: Pick<App, 'status' | 'stages' | 'message' | 'ready'>;
  press?: boolean;
  warmedUp?: boolean;
  inLogisim?: boolean;
  carryIn?: boolean;
}

// Statuses and messages are the backend's own (compute_overall_status)
const stopped = {
  status: 'stopped',
  stages: stages('pending', 'pending', 'pending', 'pending'),
  message: 'Application is stopped',
};
const running = {
  status: 'running',
  stages: stages('ready', 'running', 'ready', 'ready'),
  message: 'Application is running',
  ready: true,
};
const starting = (message: string, current: DeploymentStages) => ({
  status: 'starting',
  message,
  stages: current,
});
const creatingDeployment = starting(
  'Creating deployment...',
  stages('creating', 'pending', 'pending', 'pending')
);
const startingContainer = starting(
  'Starting container...',
  stages('ready', 'creating', 'pending', 'pending')
);
const configuringNetwork = starting(
  'Configuring network...',
  stages('ready', 'running', 'pending', 'pending')
);
const settingUpRouting = starting(
  'Setting up routing...',
  stages('ready', 'running', 'ready', 'creating')
);
const opened = { caption: 2, logisim: running, warmedUp: true } as const;

const STEPS: Step[] = [
  { ms: 1300, caption: 0, target: 'rest', logisim: stopped },
  { ms: 1300, caption: 0, target: 'start', logisim: stopped },
  { ms: 250, caption: 1, target: 'start', logisim: stopped, press: true },
  { ms: 1100, caption: 1, target: 'rest', logisim: creatingDeployment },
  { ms: 1500, caption: 1, target: 'rest', logisim: startingContainer },
  { ms: 900, caption: 1, target: 'rest', logisim: configuringNetwork },
  { ms: 1000, caption: 1, target: 'rest', logisim: settingUpRouting },
  { ms: 1500, caption: 1, target: 'rest', logisim: running },
  { ms: 2200, caption: 1, target: 'open', logisim: running, warmedUp: true },
  { ...opened, ms: 250, target: 'open', press: true },
  { ...opened, ms: 1900, target: 'pin', inLogisim: true },
  { ...opened, ms: 3300, target: 'pin', inLogisim: true, carryIn: true },
];

const captionDuration = (caption: number) =>
  STEPS.reduce((total, step) => (step.caption === caption ? total + step.ms : total), 0);

const TARGET_SELECTOR: Record<Exclude<Target, 'rest'>, string> = {
  start: '[role=group] button[data-slot=button]',
  open: '[role=group] a[data-slot=button]',
  pin: '[data-demo-pin]',
};

const LOGISIM_HOST = 'student1-logisim.melekabderrahmane.com';

const baseApp = { deployment_status: false, is_deployed: false, app_type: 'novnc' as const };

const demoApps = (step: Step): App[] => [
  {
    ...baseApp,
    ...step.logisim,
    id: 'LOGISIM',
    name: 'LOGISIM',
    novnc_url: `https://${LOGISIM_HOST}`,
    vnc_pass: '8c1f0e5b7a2d4f963be07d51a9c4e832',
  },
  { ...baseApp, ...stopped, id: 'PINBALL', name: 'PINBALL' },
];

// Copy of the signed-in Header, which needs the router and the auth store
function HeaderCopy() {
  const navLink = 'rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground';

  return (
    <div className="absolute inset-x-0 top-0 z-10 border-b border-border/60 bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Wordmark />
        <div className="hidden items-center gap-1 md:flex">
          <span className={navLink}>Dashboard</span>
          <span className={cn(navLink, 'bg-primary/15 text-primary')}>Apps</span>
          <span className={navLink}>Files</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" size="icon">
            <Sun className="not-dark:hidden" />
            <Moon className="dark:hidden" />
          </Button>
          <span className="hidden px-2 text-sm md:block">student1</span>
          <Button variant="ghost" className="hidden md:inline-flex">
            <LogOut />
            Sign out
          </Button>
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu />
          </Button>
        </div>
      </div>
    </div>
  );
}

const Tab = ({ active, children }: { active: boolean; children: string }) => (
  <span
    className={cn(
      'max-w-40 truncate rounded-t-lg px-3 py-1.5',
      active ? 'bg-card text-foreground' : 'text-muted-foreground'
    )}
  >
    {children}
  </span>
);

// The real Apps page components with scripted data, laid out at a normal window size and
// scaled down to fit. Below `md` that window is phone sized, so the breakpoints inside agree
// with it.
function Walkthrough({ step }: { step: Step }) {
  const stage = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [scroll, setScroll] = useState(0);

  useLayoutEffect(() => {
    const el = stage.current!;
    const frame = el.parentElement!;
    const fit = () => setScale(frame.clientWidth / el.offsetWidth);
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  // Aim the pointer at the real button, wherever the layout has put it
  useLayoutEffect(() => {
    if (!scale) return;
    const { offsetWidth: width, offsetHeight: height } = stage.current!;
    if (step.target === 'rest') {
      setScroll(0);
      setPointer({ x: width * 0.62, y: height * 0.9 });
      return;
    }
    const target = stage
      .current!.querySelector(TARGET_SELECTOR[step.target])!
      .getBoundingClientRect();
    // Buttons are measured against the page, so its scroll position doesn't matter
    const origin = (step.target === 'pin' ? stage : page).current!.getBoundingClientRect();
    const x = (target.left + target.width / 2 - origin.left) / scale;
    const y = (target.top + target.height / 2 - origin.top) / scale;
    // Scroll down when the button is below the fold, as a user would
    const nextScroll = step.target === 'pin' ? 0 : Math.max(0, y + 60 - height);
    setScroll(nextScroll);
    setPointer({ x, y: y - nextScroll });
  }, [step, scale]);

  const apps = demoApps(step);
  const { inLogisim = false } = step;

  return (
    <div
      role="img"
      aria-label="Walkthrough: Start is pressed on the Logisim card, the deployment, container, network and routing stages finish one by one, then Open is pressed and Logisim appears in a new browser tab."
      className="overflow-hidden rounded-2xl border bg-card text-left"
    >
      <div inert aria-hidden>
        <div className="flex gap-1 bg-muted px-2 pt-2 text-xs">
          <Tab active={!inLogisim}>Apps | EasyTP</Tab>
          {inLogisim && <Tab active>Logisim - noVNC</Tab>}
        </div>
        <div className="border-b px-2 py-1.5">
          <p className="truncate rounded-full bg-muted px-3 py-1 font-mono text-xs text-muted-foreground">
            {inLogisim ? `${LOGISIM_HOST}/vnc.html` : 'easytp.melekabderrahmane.com/apps'}
          </p>
        </div>

        <div className="relative aspect-[390/680] overflow-hidden md:aspect-[1152/720]">
          <div
            ref={stage}
            data-press={step.press ? step.target : undefined}
            className="demo-stage absolute top-0 left-0 h-[680px] w-[390px] origin-top-left overflow-hidden bg-background md:h-[720px] md:w-[1152px]"
            style={{ transform: `scale(${scale})` }}
          >
            <HeaderCopy />
            <div
              ref={page}
              className="absolute inset-x-0 top-0 transition-transform duration-500"
              style={{ transform: `translateY(${-scroll}px)` }}
            >
              {/* Same wrappers as Layout and the Apps page */}
              <div className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
                <div className="space-y-8 py-8 sm:py-12">
                  <AppsHeading apps={apps} />
                  <AppGrid count={apps.length}>
                    {apps.map((app, i) => (
                      <AppCard
                        key={app.id}
                        app={app}
                        index={i}
                        isFullyReady={Boolean(app.ready && step.warmedUp)}
                        isWarmingUp={Boolean(app.ready && !step.warmedUp)}
                      />
                    ))}
                  </AppGrid>
                </div>
              </div>
            </div>

            {inLogisim && (
              <div className="absolute inset-0 z-20">
                <LogisimDesktop carryIn={Boolean(step.carryIn)} />
              </div>
            )}

            <MousePointer2
              className="absolute top-0 left-0 z-30 size-7 origin-top-left fill-pop-ink stroke-card transition-transform duration-700 ease-in-out motion-reduce:hidden dark:stroke-foreground"
              style={{ transform: `translate(${pointer.x}px, ${pointer.y}px)` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function ScriptedDemo() {
  const [reducedMotion] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [stepIndex, setStepIndex] = useState(reducedMotion ? STEPS.length - 1 : 0);
  const [paused, setPaused] = useState(false);
  const elapsed = useRef(0);
  const step = STEPS[stepIndex];

  // One timeout per step. Pausing keeps the time already spent in the step.
  useEffect(() => {
    if (paused || reducedMotion) return;
    const startedAt = performance.now();
    let finished = false;
    const id = setTimeout(() => {
      finished = true;
      setStepIndex((i) => (i + 1) % STEPS.length);
    }, step.ms - elapsed.current);
    return () => {
      clearTimeout(id);
      elapsed.current = finished ? 0 : elapsed.current + performance.now() - startedAt;
    };
  }, [step, paused, reducedMotion]);

  return (
    <>
      <Walkthrough step={step} />
      <div className="mt-6 flex items-center gap-3 sm:gap-5">
        <ol className="grid flex-1 grid-cols-3 gap-3 text-left sm:gap-5">
          {captions.map((caption, i) => (
            <li key={caption} className="text-xs font-semibold sm:text-base">
              <span className="mb-2 block h-1.5 overflow-hidden rounded-full bg-secondary" aria-hidden>
                <span
                  className={cn(
                    'block h-full origin-left rounded-full bg-pop-1',
                    i > step.caption && 'scale-x-0',
                    i === step.caption && !reducedMotion && 'demo-bar'
                  )}
                  style={{
                    animationDuration: `${captionDuration(i)}ms`,
                    animationPlayState: paused ? 'paused' : 'running',
                  }}
                />
              </span>
              {caption}
            </li>
          ))}
        </ol>
        <Button
          variant="outline"
          size="icon"
          className="motion-reduce:hidden"
          aria-label={paused ? 'Play walkthrough' : 'Pause walkthrough'}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play /> : <Pause />}
        </Button>
      </div>
    </>
  );
}

export function Demo() {
  if (!DEMO_VIDEO) return <ScriptedDemo />;

  return (
    <div className="overflow-hidden rounded-2xl border">
      <video
        src={DEMO_VIDEO}
        className="block w-full"
        autoPlay={!matchMedia('(prefers-reduced-motion: reduce)').matches}
        muted
        loop
        playsInline
        controls
        aria-label="Starting an app and using it in a browser tab"
      />
    </div>
  );
}
