import type { ReactNode } from 'react';
import type { GuideStepKind } from './guideData';

/**
 * Original inline illustrations of the Guide. One language: a soft round
 * plate, skin and cloth gradients, one red accent for the action. All are
 * drawn in a 120 x 120 box. Colours come from the --guide-* tokens through the
 * shared gradients in GuideDefs. The art is decoration: the text next to it
 * carries every instruction, so the SVGs are hidden from assistive tech.
 *
 * Motion is CSS only (guide.css, classes ga-*). The poses drawn here are the
 * end state, so with animation off the picture still reads correctly.
 */

/** Gradients shared by every illustration. Render once per screen. */
export function GuideDefs() {
  return (
    <svg
      className="ga-defs"
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="ga-plate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--guide-plate-a)' }} />
          <stop offset="1" style={{ stopColor: 'var(--guide-plate-b)' }} />
        </linearGradient>
        <linearGradient id="ga-skin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--guide-skin-a)' }} />
          <stop offset="1" style={{ stopColor: 'var(--guide-skin-b)' }} />
        </linearGradient>
        <linearGradient id="ga-cloth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--guide-cloth-a)' }} />
          <stop offset="1" style={{ stopColor: 'var(--guide-cloth-b)' }} />
        </linearGradient>
        <linearGradient id="ga-accent" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--guide-accent-a)' }} />
          <stop offset="1" style={{ stopColor: 'var(--guide-accent-b)' }} />
        </linearGradient>
      </defs>
    </svg>
  );
}

function Frame({ children, kind }: { children: ReactNode; kind: string }) {
  return (
    <svg
      className="ga"
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
      data-art={kind}
    >
      <circle cx="60" cy="60" r="58" fill="url(#ga-plate)" />
      {children}
    </svg>
  );
}

function Head({
  x = 60,
  y = 40,
  r = 15,
}: {
  x?: number;
  y?: number;
  r?: number;
}) {
  return <circle cx={x} cy={y} r={r} fill="url(#ga-skin)" />;
}

function Torso({ x = 36, y = 60, w = 48, h = 52 }) {
  return (
    <rect x={x} y={y} width={w} height={h} rx="20" fill="url(#ga-cloth)" />
  );
}

function Hand({
  cx,
  cy,
  rx = 9,
  ry = 7,
  className = '',
}: {
  cx: number;
  cy: number;
  rx?: number;
  ry?: number;
  className?: string;
}) {
  return (
    <ellipse
      className={className}
      cx={cx}
      cy={cy}
      rx={rx}
      ry={ry}
      fill="url(#ga-skin)"
      stroke="var(--guide-outline)"
      strokeWidth="2"
    />
  );
}

function Burst({
  cx,
  cy,
  className = 'ga-ring',
}: {
  cx: number;
  cy: number;
  className?: string;
}) {
  return (
    <g className={className} style={{ transformOrigin: `${cx}px ${cy}px` }}>
      <circle
        cx={cx}
        cy={cy}
        r="9"
        fill="none"
        stroke="url(#ga-accent)"
        strokeWidth="4"
      />
    </g>
  );
}

function Mild() {
  return (
    <>
      <Torso />
      <Head x={56} />
      <ellipse cx="64" cy="45" rx="4" ry="3" fill="var(--guide-outline)" />
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          className="ga-puff"
          style={{ animationDelay: `${i * 0.35}s` }}
          cx={84 + i * 6}
          cy={42 - i * 7}
          r={4 - i * 0.6}
          fill="url(#ga-accent)"
        />
      ))}
    </>
  );
}

function Severe() {
  return (
    <>
      <Torso />
      <Head />
      <path
        d="M53 45h14"
        stroke="var(--guide-outline)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Hand cx={50} cy={64} />
      <Hand cx={70} cy={64} />
      <g className="ga-flash">
        <circle cx="94" cy="24" r="13" fill="url(#ga-accent)" />
        <path
          d="M94 17v9"
          stroke="#fff"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="94" cy="31" r="2.4" fill="#fff" />
      </g>
    </>
  );
}

function Call() {
  return (
    <>
      <rect x="40" y="20" width="40" height="80" rx="9" fill="url(#ga-cloth)" />
      <rect
        x="45"
        y="29"
        width="30"
        height="58"
        rx="4"
        fill="var(--guide-screen)"
      />
      <circle cx="60" cy="58" r="12" fill="url(#ga-accent)" />
      <path
        d="M55 53c1 4 4 7 8 8l2-2.5 3 1.2v3c-8 1-14-5-14-11h3z"
        fill="#fff"
      />
      <Burst cx={60} cy={58} />
    </>
  );
}

function Shout() {
  return (
    <>
      <Head x={44} y={64} />
      <Torso x={20} y={82} w={48} h={40} />
      <g className="ga-bob">
        <path
          d="M64 20h40a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H84l-12 12v-12h-8a8 8 0 0 1-8-8V28a8 8 0 0 1 8-8z"
          fill="url(#ga-accent)"
        />
        <path
          d="M84 28v14"
          stroke="#fff"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="84" cy="49" r="2.8" fill="#fff" />
      </g>
    </>
  );
}

function BackBlows() {
  return (
    <>
      <path
        d="M24 96c0-24 14-42 38-42s34 14 34 28v14H24z"
        fill="url(#ga-cloth)"
      />
      <Head x={80} y={46} r={14} />
      <path
        d="M30 100h66"
        stroke="var(--guide-outline)"
        strokeWidth="2"
        opacity=".35"
      />
      <Burst cx={56} cy={70} />
      <g className="ga-strike">
        <Hand cx={56} cy={46} rx={10} ry={8} />
        <path
          d="M44 34l-14-12"
          stroke="url(#ga-skin)"
          strokeWidth="9"
          strokeLinecap="round"
        />
      </g>
    </>
  );
}

function Abdominal() {
  return (
    <>
      <Head x={60} y={28} r={13} />
      <Torso x={34} y={46} w={52} h={64} />
      <g className="ga-thrust">
        <Hand cx={60} cy={82} rx={12} ry={10} />
        <path
          d="M30 98q30 -22 60 0"
          fill="none"
          stroke="url(#ga-skin)"
          strokeWidth="8"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M96 98q8-12 0-24m0 0l-6 6m6-6l6 6"
        fill="none"
        stroke="url(#ga-accent)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

function ChestThrusts() {
  return (
    <>
      <rect
        x="14"
        y="62"
        width="92"
        height="32"
        rx="16"
        fill="url(#ga-cloth)"
      />
      <Head x={28} y={50} r={13} />
      <path
        d="M12 98h96"
        stroke="var(--guide-outline)"
        strokeWidth="2"
        opacity=".35"
      />
      <g className="ga-compress">
        <rect
          x="58"
          y="22"
          width="9"
          height="34"
          rx="4.5"
          fill="url(#ga-skin)"
          stroke="var(--guide-outline)"
          strokeWidth="2"
        />
        <rect
          x="70"
          y="22"
          width="9"
          height="34"
          rx="4.5"
          fill="url(#ga-skin)"
          stroke="var(--guide-outline)"
          strokeWidth="2"
        />
      </g>
      <Burst cx={68} cy={66} />
    </>
  );
}

function Lay() {
  return (
    <>
      <rect
        x="12"
        y="62"
        width="96"
        height="30"
        rx="15"
        fill="url(#ga-cloth)"
      />
      <Head x={26} y={52} r={14} />
      <path
        d="M10 98h100"
        stroke="var(--guide-outline)"
        strokeWidth="2"
        opacity=".35"
      />
      <path
        d="M60 36v14m0 0l-6-6m6 6l6-6"
        fill="none"
        stroke="url(#ga-accent)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ga-bob"
      />
    </>
  );
}

function Aed() {
  return (
    <>
      <rect
        x="22"
        y="34"
        width="76"
        height="58"
        rx="12"
        fill="url(#ga-cloth)"
      />
      <rect
        x="30"
        y="42"
        width="60"
        height="30"
        rx="6"
        fill="var(--guide-screen)"
      />
      <path
        d="M34 58h12l5-9 7 18 5-9h13"
        fill="none"
        stroke="url(#ga-accent)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ga-ecg"
      />
      <circle cx="60" cy="82" r="5" fill="url(#ga-accent)" />
      <Burst cx={60} cy={82} />
    </>
  );
}

function Alone() {
  return (
    <>
      <Torso x={34} y={64} w={52} h={50} />
      <Head y={44} />
      <g className="ga-bob">
        <circle cx="94" cy="26" r="14" fill="url(#ga-accent)" />
        <path
          d="M88 26h12"
          stroke="#fff"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
    </>
  );
}

function Look() {
  return (
    <>
      <Head y={52} r={26} />
      <ellipse cx="60" cy="62" rx="11" ry="8" fill="var(--guide-mouth)" />
      <g className="ga-bob">
        <circle
          cx="86"
          cy="36"
          r="17"
          fill="none"
          stroke="url(#ga-accent)"
          strokeWidth="6"
        />
        <path
          d="M74 48L62 62"
          stroke="url(#ga-accent)"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </g>
    </>
  );
}

function Airway() {
  return (
    <>
      <Torso x={30} y={78} w={60} h={40} />
      <g className="ga-tilt">
        <Head y={52} r={22} />
        <ellipse cx="68" cy="54" rx="4" ry="3" fill="var(--guide-outline)" />
      </g>
      <path
        d="M92 30a28 28 0 0 1 12 24m0 0l-1-9m1 9l-8-3"
        fill="none"
        stroke="url(#ga-accent)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

function Breaths() {
  return (
    <>
      <Head x={46} y={58} r={22} />
      <ellipse cx="62" cy="62" rx="4" ry="3" fill="var(--guide-mouth)" />
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          className="ga-puff"
          style={{ animationDelay: `${i * 0.35}s` }}
          cx={78 + i * 10}
          cy={62 - i * 3}
          r={5 - i}
          fill="url(#ga-accent)"
        />
      ))}
    </>
  );
}

function Cpr() {
  return (
    <>
      <rect
        x="14"
        y="76"
        width="92"
        height="30"
        rx="15"
        fill="url(#ga-cloth)"
      />
      <Burst cx={60} cy={74} className="ga-beat" />
      <g className="ga-compress">
        <Hand cx={60} cy={56} rx={16} ry={9} />
        <Hand cx={60} cy={44} rx={13} ry={8} />
        <path
          d="M60 14v14m0 0l-6-6m6 6l6-6"
          fill="none"
          stroke="url(#ga-accent)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </>
  );
}

const ART: Record<GuideStepKind | 'mild' | 'severe', () => ReactNode> = {
  mild: Mild,
  severe: Severe,
  call: Call,
  shout: Shout,
  backBlows: BackBlows,
  chestThrusts: ChestThrusts,
  abdominalThrusts: Abdominal,
  lay: Lay,
  aed: Aed,
  loneRescuer: Alone,
  lookMouth: Look,
  openAirway: Airway,
  rescueBreaths: Breaths,
  cpr: Cpr,
};

export function GuideArt({
  kind,
}: {
  kind: GuideStepKind | 'mild' | 'severe';
}) {
  const Art = ART[kind];
  return (
    <Frame kind={kind}>
      <Art />
    </Frame>
  );
}

/** A circle with a slash over a small glyph. Decoration beside each "do not" text. */
export function DontMark() {
  return (
    <svg
      className="ga-dont"
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <circle
        cx="24"
        cy="24"
        r="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
      />
      <path
        d="M10 38L38 10"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}
