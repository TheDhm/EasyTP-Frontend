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
    <svg viewBox="0 0 320 180" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {/* Table lying on its side: plunger lane on the left, flippers on the right */}
      <path d="M50 14h196a44 44 0 0 1 44 44v64a44 44 0 0 1-44 44H50a24 24 0 0 1-24-24V38a24 24 0 0 1 24-24z" fill="currentColor" fillOpacity="0.1" />
      <path d="M26 142h150" />
      <g fill="currentColor" fillOpacity="0.2">
        <circle cx="84" cy="54" r="21" />
        <circle cx="96" cy="108" r="17" />
        <circle cx="146" cy="76" r="24" />
      </g>
      <g fill="currentColor" stroke="none">
        <circle cx="84" cy="54" r="7" />
        <circle cx="96" cy="108" r="6" />
        <circle cx="146" cy="76" r="8" />
        <circle cx="206" cy="56" r="10" />
      </g>
      <path d="M176 66l14-5" strokeDasharray="1 11" />
      <path d="M216 34l34 34M216 146l34-34" strokeWidth="13" />
    </svg>
  );
}
