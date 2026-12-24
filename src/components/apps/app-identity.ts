import { CircuitArt, PinballArt } from './AppArt';

const COLORS = [
  { off: 'bg-chart-1/15 text-chart-1', on: 'bg-pop-1 text-pop-ink' },
  { off: 'bg-chart-2/15 text-chart-2', on: 'bg-pop-2 text-pop-ink' },
  { off: 'bg-chart-3/15 text-chart-3', on: 'bg-pop-3 text-pop-ink' },
  { off: 'bg-chart-4/15 text-chart-4', on: 'bg-pop-4 text-pop-ink' },
  { off: 'bg-chart-5/15 text-chart-5', on: 'bg-pop-5 text-pop-ink' },
];

// Same art and colours as the app tiles on the landing page
const KNOWN_APPS = {
  LOGISIM: { label: 'Logisim', Art: CircuitArt, color: COLORS[1] },
  PINBALL: { label: 'Pinball', Art: PinballArt, color: COLORS[3] },
};

// How an app looks and what it is called in the UI. The backend names are upper case and are
// also the ids used in API calls, so only ever use the label for display.
export const getAppIdentity = (name: string, index = 0) =>
  KNOWN_APPS[name.toUpperCase() as keyof typeof KNOWN_APPS] ?? {
    // Only plain upper-case words are changed: "GIMP" becomes "Gimp", "GNS3" and "KiCad" stay
    label: /^[A-Z]+$/.test(name) ? name.charAt(0) + name.slice(1).toLowerCase() : name,
    Art: null,
    color: COLORS[index % COLORS.length],
  };
