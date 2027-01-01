import type { ReactNode } from 'react';
import type { AnimationId } from '../illustrations/ids';
import {
  Arrow,
  CurveArrow,
  Eye,
  Ground,
  Head2,
  Line,
  Moving,
  Standing,
  Waves,
} from './primitives';

/** All scenes are drawn in a 200 x 140 box. Each shows only what the node text says. */

function CheckResponse() {
  return (
    <>
      <Ground />
      <Standing x={90} casualty />
      <Waves x={98} y={40} />
      <text className="sa-text" x="150" y="62">
        ?
      </text>
    </>
  );
}

function CheckBreathing() {
  return (
    <>
      <Ground />
      <Standing x={100} casualty />
      <Moving className="sa-breathe">
        <ellipse className="sa-ring" cx="100" cy="72" rx="13" ry="15" />
      </Moving>
      <Arrow x1={80} y1={72} x2={68} y2={72} />
      <Arrow x1={120} y1={72} x2={132} y2={72} />
      <Eye x={30} y={30} />
      <text className="sa-text" x="150" y="62">
        ?
      </text>
    </>
  );
}

function CoughEncourage() {
  return (
    <>
      <Ground />
      <Standing x={40} />
      <Eye x={40} y={14} />
      <Head2 x={112} y={44} casualty />
      <Line
        pts={[
          [110, 56],
          [106, 92],
        ]}
      />
      <Line
        pts={[
          [98, 125],
          [106, 92],
          [116, 125],
        ]}
      />
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          className="sa-puff"
          style={{ animationDelay: `${i * 0.3}s` }}
          cx={128 + i * 2}
          cy={46 - i * 2}
          r={3 + (i % 2)}
        />
      ))}
      <Arrow x1={140} y1={60} x2={168} y2={60} />
    </>
  );
}

function CallEmergency() {
  return (
    <>
      <Ground />
      <Standing x={40} />
      <Waves x={48} y={40} />
      <rect className="sa-box" x="126" y="52" width="34" height="62" rx="7" />
      <line className="sa-line" x1="136" y1="104" x2="150" y2="104" />
      <Waves x={160} y={80} />
    </>
  );
}

/** Rescuer behind the casualty, both standing, casualty facing right. */
function Behind({ children }: { children: ReactNode }) {
  return (
    <>
      <Ground />
      <Standing x={68} arms={false} />
      <Standing x={108} casualty arms={false} />
      {children}
    </>
  );
}

function AbdominalThrusts() {
  return (
    <Behind>
      <Line
        pts={[
          [70, 58],
          [114, 84],
        ]}
      />
      <circle className="sa-dot" cx="113" cy="96" r="3" />
      <Moving className="sa-thrust">
        <circle className="sa-hand" cx="114" cy="84" r="7" />
        <circle className="sa-hand-over" cx="108" cy="82" r="4" />
      </Moving>
      <Arrow x1={150} y1={104} x2={128} y2={86} />
    </Behind>
  );
}

function ChestThrustsAdult() {
  return (
    <Behind>
      <Line
        pts={[
          [70, 58],
          [114, 66],
        ]}
      />
      <Moving className="sa-back">
        <circle className="sa-hand" cx="114" cy="66" r="7" />
        <circle className="sa-hand-over" cx="108" cy="64" r="4" />
      </Moving>
      <Arrow x1={150} y1={66} x2={128} y2={66} />
    </Behind>
  );
}

function BackBlowsChild() {
  return (
    <>
      <Ground />
      <Standing x={42} arms={false} />
      <Head2 x={120} y={50} casualty />
      <Line
        pts={[
          [88, 125],
          [92, 92],
          [108, 62],
        ]}
      />
      <Line
        pts={[
          [100, 125],
          [92, 92],
        ]}
      />
      <Line
        pts={[
          [44, 58],
          [110, 76],
        ]}
      />
      <Moving className="sa-tap">
        <Line
          pts={[
            [44, 56],
            [84, 64],
          ]}
        />
        <circle className="sa-hand" cx="92" cy="66" r="6" />
      </Moving>
      <Arrow x1={72} y1={34} x2={90} y2={54} />
    </>
  );
}

function BackBlowsInfant() {
  return (
    <>
      <Ground />
      <Standing x={30} arms={false} />
      <Line
        pts={[
          [30, 56],
          [52, 84],
          [126, 102],
        ]}
      />
      <Line
        pts={[
          [66, 76],
          [120, 88],
        ]}
        className="sa-baby"
      />
      <Head2 x={132} y={92} r={8} casualty />
      <Moving className="sa-tap-down">
        <Line
          pts={[
            [30, 54],
            [64, 42],
            [92, 66],
          ]}
        />
        <circle className="sa-hand" cx="92" cy="70" r="6" />
      </Moving>
      <Arrow x1={92} y1={26} x2={92} y2={50} />
    </>
  );
}

function ChestThrustsInfant() {
  return (
    <>
      <Ground />
      <Line
        pts={[
          [30, 40],
          [30, 92],
          [110, 106],
          [110, 125],
        ]}
      />
      <Head2 x={30} y={26} />
      <Line
        pts={[
          [58, 80],
          [114, 93],
        ]}
        className="sa-baby"
      />
      <Head2 x={126} y={96} r={8} casualty />
      <circle className="sa-hand-over" cx="126" cy="112" r="6" />
      <Line
        pts={[
          [78, 90],
          [86, 100],
          [96, 98],
        ]}
        className="sa-thin"
      />
      <Moving className="sa-press">
        <circle className="sa-hand" cx="84" cy="78" r="4.5" />
        <circle className="sa-hand" cx="92" cy="80" r="4.5" />
      </Moving>
      <Arrow x1={88} y1={42} x2={88} y2={66} />
    </>
  );
}

function LookInMouth() {
  return (
    <>
      <Head2 x={100} y={74} r={42} casualty />
      <circle className="sa-head" cx="84" cy="62" r="4" />
      <circle className="sa-head" cx="116" cy="62" r="4" />
      <ellipse className="sa-mouth" cx="100" cy="92" rx="16" ry="10" />
      <Moving className="sa-out">
        <circle className="sa-hand" cx="104" cy="92" r="5" />
      </Moving>
      <Arrow x1={126} y1={92} x2={170} y2={92} />
      <Eye x={30} y={26} />
      <line className="sa-sight" x1="40" y1="34" x2="78" y2="70" />
    </>
  );
}

function LayOnBack() {
  return (
    <>
      <Ground y={124} />
      <Line
        pts={[
          [30, 112],
          [30, 30],
        ]}
        className="sa-ghost"
      />
      <Moving className="sa-lay">
        <Line
          pts={[
            [30, 112],
            [134, 112],
          ]}
          className="sa-body"
        />
        <Head2 x={150} y={108} casualty />
      </Moving>
      <CurveArrow from={[44, 30]} ctrl={[130, 20]} to={[160, 84]} />
    </>
  );
}

type CprKind = 'adult' | 'child' | 'infant';

function Cpr({ kind }: { kind: CprKind }) {
  const infant = kind === 'infant';
  const chest = infant ? 100 : kind === 'child' ? 98 : 112;
  const end = infant ? 130 : kind === 'child' ? 124 : 138;
  return (
    <>
      <Ground y={124} />
      <Line
        pts={[
          [infant ? 60 : 24, 114],
          [end, 114],
        ]}
        className="sa-body"
      />
      <Head2 x={end + 14} y={110} r={infant ? 8 : 10} casualty />
      {infant ? (
        <>
          <Line
            pts={[
              [92, 108],
              [96, 122],
              [108, 122],
              [110, 108],
            ]}
            className="sa-thin"
          />
          <Moving className="sa-press">
            <circle className="sa-hand" cx="96" cy="102" r="5" />
            <circle className="sa-hand" cx="105" cy="102" r="5" />
          </Moving>
        </>
      ) : (
        <>
          <Line
            pts={[
              [78, 96],
              [92, 120],
              [64, 120],
            ]}
          />
          <Moving className="sa-press">
            <Line
              pts={[
                [78, 96],
                [chest - 4, 58],
              ]}
            />
            <Head2 x={chest + 2} y={46} r={9} />
            <Line
              pts={[
                [chest, 58],
                [chest, 100],
              ]}
            />
            <circle className="sa-hand" cx={chest} cy="104" r="7" />
            {kind === 'adult' && (
              <circle className="sa-hand-over" cx={chest - 3} cy="100" r="5" />
            )}
          </Moving>
        </>
      )}
      <Arrow x1={chest + 32} y1={80} x2={chest + 32} y2={102} />
      <text className="sa-num" x="168" y="50">
        30
      </text>
    </>
  );
}

function RescueBreaths() {
  return (
    <>
      <Ground y={124} />
      <Line
        pts={[
          [12, 114],
          [112, 114],
        ]}
        className="sa-body"
      />
      <Head2 x={128} y={110} casualty />
      <Moving className="sa-rise">
        <path className="sa-ring" d="M44 110 Q62 90 80 110" />
      </Moving>
      <Arrow x1={62} y1={80} x2={62} y2={66} />
      <Head2 x={144} y={76} />
      <Line
        pts={[
          [152, 70],
          [186, 36],
        ]}
      />
      <Moving className="sa-air">
        <Arrow x1={138} y1={88} x2={133} y2={100} />
      </Moving>
    </>
  );
}

function Recovered() {
  return (
    <>
      <Ground />
      <Standing x={60} arms={false} />
      <Line
        pts={[
          [44, 40],
          [60, 62],
          [76, 40],
        ]}
      />
      <path className="sa-check" d="M110 62 L124 76 L150 44" />
      <rect className="sa-box" x="120" y="88" width="40" height="36" rx="6" />
      <path className="sa-line" d="M140 94 v24 M128 106 h24" />
    </>
  );
}

function HelpArrives() {
  return (
    <>
      <Ground y={124} />
      <Line
        pts={[
          [12, 114],
          [92, 114],
        ]}
        className="sa-body"
      />
      <Head2 x={108} y={110} casualty />
      <Moving className="sa-walk">
        <Standing x={150} arms={false} />
        <rect className="sa-box" x="141" y="60" width="18" height="18" rx="3" />
        <path className="sa-line" d="M150 63 v12 M144 69 h12" />
      </Moving>
      <Arrow x1={190} y1={102} x2={172} y2={102} />
    </>
  );
}

export const SCENES: Record<Exclude<AnimationId, 'none'>, () => ReactNode> = {
  'check-response': CheckResponse,
  'check-breathing': CheckBreathing,
  'cough-encourage': CoughEncourage,
  'call-emergency': CallEmergency,
  'back-blows-child': BackBlowsChild,
  'back-blows-infant': BackBlowsInfant,
  'abdominal-thrusts': AbdominalThrusts,
  'chest-thrusts-adult': ChestThrustsAdult,
  'chest-thrusts-infant': ChestThrustsInfant,
  'look-in-mouth': LookInMouth,
  'lay-on-back': LayOnBack,
  'cpr-compressions-adult': () => <Cpr kind="adult" />,
  'cpr-compressions-child': () => <Cpr kind="child" />,
  'cpr-compressions-infant': () => <Cpr kind="infant" />,
  'rescue-breaths': RescueBreaths,
  recovered: Recovered,
  'help-arrives': HelpArrives,
};
