// Drawings for the app tiles. They inherit currentColor.

export function CircuitArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 180" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M20 50h72M20 100h72M20 150h140v-32h30M153 75h37M250 96h50" />
      <path d="M92 36h22a39 39 0 0 1 0 78H92z" fill="currentColor" fillOpacity="0.18" />
      <path d="M182 57q16 39 0 78 46 4 68-39-22-43-68-39z" fill="currentColor" fillOpacity="0.18" />
      <g fill="currentColor" stroke="none">
        <circle cx="20" cy="50" r="9" />
        <circle cx="20" cy="100" r="9" />
        <circle cx="20" cy="150" r="9" />
        <circle cx="300" cy="96" r="11" />
      </g>
    </svg>
  );
}

export function PinballArt({ className }: { className?: string }) {
  return (
    <svg viewBox="6 10 108 152" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {/* Arched table, open at the bottom: three bumpers, the ball, left flipper at rest, right mid-swing */}
      <path d="M30 140l-14-10V62a44 44 0 0 1 88 0v68l-14 10" />
      <circle cx="60" cy="52" r="10" fill="currentColor" fillOpacity="0.2" />
      <circle cx="42" cy="80" r="10" fill="currentColor" fillOpacity="0.2" />
      <circle cx="78" cy="80" r="10" fill="currentColor" fillOpacity="0.2" />
      <circle cx="64" cy="110" r="6" fill="currentColor" stroke="none" />
      <path d="M32.1 145.9L51.0 154.0L35.9 140.1z" fill="currentColor" strokeWidth="7.0" />
      <path d="M87.8 140.0L69.0 133.0L84.2 146.0z" fill="currentColor" strokeWidth="7.0" />
    </svg>
  );
}
