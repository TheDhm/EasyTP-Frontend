import type { ReactNode } from 'react';

// Logisim 2.7.1 as the app container shows it: an Openbox window over a tint2 taskbar. The
// colours are Logisim's own, so they are fixed in demo.css and ignore the site theme.

const libraries = ['Wiring', 'Gates', 'Plexers', 'Arithmetic', 'Memory', 'Input/Output', 'Base'];
const menus = ['File', 'Edit', 'Project', 'Simulate', 'Window', 'Help'];
const attributes = [
  ['Circuit Name', 'main'],
  ['Shared Label', ''],
  ['Shared Label Facing', 'East'],
  ['Shared Label Font', 'SansSerif Plain 12'],
];

const Wire = ({ on, d }: { on: boolean; d: string }) => (
  <path d={d} className={on ? 'lg-wire-on' : 'lg-wire-off'} strokeWidth="4" fill="none" />
);

const Bit = ({ x, y, on, out }: { x: number; y: number; on: boolean; out?: boolean }) => (
  <g>
    <rect x={x - 13} y={y - 13} width="26" height="26" rx={out ? 13 : 0} className="lg-part" />
    <circle cx={x} cy={y} r="9" className={on ? 'lg-fill-on' : 'lg-fill-off'} />
    <text x={x} y={y + 5} textAnchor="middle" className="lg-bit">
      {on ? 1 : 0}
    </text>
  </g>
);

// One-bit full adder with A on and B off, so A xor B is on
function FullAdder({ carryIn }: { carryIn: boolean }) {
  const sum = !carryIn;
  const carryOut = carryIn;

  return (
    <svg viewBox="20 70 480 280" className="h-full w-full">
      <Wire on d="M80 100H165M120 100V290H300" />
      <Wire on={false} d="M80 140H165M100 140V330H300" />
      <Wire on={carryIn} d="M80 180H270V160H295M270 180V250H300" />
      <Wire on d="M220 120H295M240 120V210H300" />
      <Wire on={sum} d="M350 140H460" />
      <Wire on={carryOut} d="M350 230H370V250H395" />
      <Wire on={false} d="M350 310H370V290H395" />
      <Wire on={carryOut} d="M440 270H460" />
      <g className="lg-part" strokeLinejoin="round">
        <path d="M168 95q14 25 0 50 35 2 52-25-17-27-52-25z" />
        <path d="M298 115q14 25 0 50 35 2 52-25-17-27-52-25z" />
        {/* The second curve that makes the first two gates XOR */}
        <path d="M159 95q14 25 0 50M289 115q14 25 0 50" fill="none" />
        <path d="M300 205h25a25 25 0 0 1 0 50h-25z" />
        <path d="M300 285h25a25 25 0 0 1 0 50h-25z" />
        <path d="M390 245q14 25 0 50 34 2 50-25-16-27-50-25z" />
      </g>
      <g className="lg-label">
        <text x="52" y="105" textAnchor="end">A</text>
        <text x="52" y="145" textAnchor="end">B</text>
        <text x="52" y="185" textAnchor="end">Cin</text>
        <text x="474" y="118" textAnchor="middle">Sum</text>
        <text x="474" y="248" textAnchor="middle">Cout</text>
      </g>
      <Bit x={72} y={100} on />
      <Bit x={72} y={140} on={false} />
      <g data-demo-pin>
        <Bit x={72} y={180} on={carryIn} />
      </g>
      <Bit x={474} y={140} on={sum} out />
      <Bit x={474} y={270} on={carryOut} out />
    </svg>
  );
}

const Tool = ({ active, children }: { active?: boolean; children: ReactNode }) => (
  <span className={`grid size-7 place-items-center ${active ? 'lg-tool-active' : ''}`}>
    <svg viewBox="0 0 20 20" className="lg-icon size-5">
      {children}
    </svg>
  </span>
);

export function LogisimDesktop({ carryIn }: { carryIn: boolean }) {
  return (
    <div className="lg-desktop flex h-full flex-col text-xs">
      <div className="min-h-0 flex-1 p-2 md:px-14 md:py-6">
        <div className="lg-window flex h-full flex-col">
          <div className="lg-titlebar flex h-6 shrink-0 items-center justify-between px-2">
            <span className="truncate">Logisim: main of full-adder</span>
            <span className="tracking-widest">_ □ ×</span>
          </div>
          <div className="lg-chrome flex h-6 shrink-0 items-center gap-3 px-2 whitespace-nowrap">
            {menus.map((menu) => (
              <span key={menu}>{menu}</span>
            ))}
          </div>
          <div className="lg-chrome lg-line-b flex h-9 shrink-0 items-center px-1">
            <Tool active>
              <path d="M7 17l-2-6 2-1 1 2V3h2v6l5 1v7z" />
            </Tool>
            <Tool>
              <path d="M5 2l10 9-5 1 3 6-2 1-3-6-3 3z" />
            </Tool>
            <Tool>
              <path d="M10 3L4 17M10 3l6 14M6 12h8" />
            </Tool>
            <Tool>
              <path d="M3 5h10v10H3zM13 10h4" />
            </Tool>
            <Tool>
              <path d="M8 5a5 5 0 1 0 0 10A5 5 0 0 0 8 5zM13 10h4" />
            </Tool>
            <Tool>
              <path d="M4 4l10 6-10 6zM16 10h2" />
            </Tool>
            <Tool>
              <path d="M4 4h5a6 6 0 0 1 0 12H4z" />
            </Tool>
            <Tool>
              <path d="M4 4q4 6 0 12 9 0 13-6-4-6-13-6z" />
            </Tool>
          </div>
          <div className="flex min-h-0 flex-1">
            <div className="lg-chrome hidden w-60 shrink-0 flex-col md:flex">
              <div className="lg-pane flex-1 space-y-1 overflow-hidden p-2">
                <p>▾ full-adder</p>
                <p className="lg-selected ml-5 w-fit px-1">main</p>
                {libraries.map((library) => (
                  <p key={library}>▸ {library}</p>
                ))}
              </div>
              <div className="lg-pane mt-1">
                <p className="lg-chrome py-1 text-center font-semibold">Circuit: main</p>
                {attributes.map(([name, value]) => (
                  <p key={name} className="lg-line-t grid h-6 grid-cols-2 items-center">
                    <span className="truncate px-1">{name}</span>
                    <span className="lg-line-l truncate px-1 leading-6">{value}</span>
                  </p>
                ))}
              </div>
              <p className="px-2 py-1">100%</p>
            </div>
            <div className="lg-canvas min-w-0 flex-1 p-4 md:p-10">
              <FullAdder carryIn={carryIn} />
            </div>
          </div>
        </div>
      </div>
      <div className="lg-taskbar flex h-8 shrink-0 items-center px-2">
        <span className="lg-task truncate px-3 py-1">Logisim: main of full-adder</span>
      </div>
    </div>
  );
}
