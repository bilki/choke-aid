import type { CSSProperties, ReactNode } from 'react';

/** Arrowhead with its tip at (x, y), pointing along `angle` (radians). */
function Head({ x, y, angle }: { x: number; y: number; angle: number }) {
  const a1 = angle + Math.PI - 0.5;
  const a2 = angle + Math.PI + 0.5;
  const p = (a: number) =>
    `${(x + 9 * Math.cos(a)).toFixed(1)},${(y + 9 * Math.sin(a)).toFixed(1)}`;
  return (
    <polygon className="sa-arrowhead" points={`${x},${y} ${p(a1)} ${p(a2)}`} />
  );
}

/** Straight arrow. Arrows are drawn in animated and static modes alike. */
export function Arrow(props: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}) {
  const { x1, y1, x2, y2 } = props;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  return (
    <g data-arrow="">
      <line className="sa-arrow" x1={x1} y1={y1} x2={x2} y2={y2} />
      <Head x={x2} y={y2} angle={angle} />
    </g>
  );
}

/** Curved arrow: quadratic path with the head at the end point. */
export function CurveArrow(props: {
  from: [number, number];
  ctrl: [number, number];
  to: [number, number];
}) {
  const { from, ctrl, to } = props;
  const angle = Math.atan2(to[1] - ctrl[1], to[0] - ctrl[0]);
  return (
    <g data-arrow="">
      <path
        className="sa-arrow"
        d={`M${from[0]} ${from[1]} Q${ctrl[0]} ${ctrl[1]} ${to[0]} ${to[1]}`}
      />
      <Head x={to[0]} y={to[1]} angle={angle} />
    </g>
  );
}

export function Line({
  pts,
  className = '',
}: {
  pts: number[][];
  className?: string;
}) {
  return (
    <polyline
      className={`sa-line ${className}`}
      points={pts.map((p) => p.join(',')).join(' ')}
    />
  );
}

/** Rescuer head: solid. Casualty head: outlined and tinted. */
export function Head2({
  x,
  y,
  r = 10,
  casualty = false,
}: {
  x: number;
  y: number;
  r?: number;
  casualty?: boolean;
}) {
  return (
    <circle className={casualty ? 'sa-headc' : 'sa-head'} cx={x} cy={y} r={r} />
  );
}

/** Upright figure from head to feet standing at x, ground at y 125. */
export function Standing({
  x,
  casualty = false,
  arms = true,
}: {
  x: number;
  casualty?: boolean;
  arms?: boolean;
}) {
  return (
    <g>
      <Head2 x={x} y={38} casualty={casualty} />
      <Line
        pts={[
          [x, 50],
          [x, 92],
        ]}
      />
      <Line
        pts={[
          [x - 9, 125],
          [x, 92],
          [x + 9, 125],
        ]}
      />
      {arms && (
        <Line
          pts={[
            [x - 12, 84],
            [x, 60],
            [x + 12, 84],
          ]}
        />
      )}
    </g>
  );
}

/** Sound lines leaving a mouth at (x, y). */
export function Waves({ x, y }: { x: number; y: number }) {
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          className="sa-wave"
          style={{ animationDelay: `${i * 0.25}s` } as CSSProperties}
          d={`M${x + 6 + i * 9} ${y - 6 - i * 3} Q${x + 12 + i * 9} ${y} ${x + 6 + i * 9} ${y + 6 + i * 3}`}
        />
      ))}
    </g>
  );
}

/** An eye with a dashed line of sight, meaning "watch". */
export function Eye({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="sa-eye" d="M-13 0 Q0 -11 13 0 Q0 11 -13 0Z" />
      <circle className="sa-head" cx="0" cy="0" r="3.5" />
    </g>
  );
}

export function Ground({ y = 125 }: { y?: number }) {
  return <line className="sa-ground" x1="8" y1={y} x2="192" y2={y} />;
}

export function Moving({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return <g className={`sa-m ${className}`}>{children}</g>;
}
