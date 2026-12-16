import { MOTOR } from "@/projects/l2-rocket";

/** Thrust over time for the J270W, traced from AeroTech's datasheet chart. */
export function ThrustCurve() {
  const W = 320;
  const H = 100;
  const pad = { l: 26, r: 6, t: 8, b: 20 };
  const maxT = 2.8;
  const maxF = 90;
  const x = (t: number) => pad.l + (t / maxT) * (W - pad.l - pad.r);
  const y = (f: number) => pad.t + (1 - f / maxF) * (H - pad.t - pad.b);
  const pts = MOTOR.thrustCurve.map(([t, f]) => `${x(t).toFixed(1)},${y(f).toFixed(1)}`).join(" ");
  return (
    <figure className="mt-5">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Thrust curve: about 75 to 80 pounds for two seconds, tailing off to zero at 2.6 seconds">
        {[0, 40, 80].map((f) => (
          <g key={f}>
            <line x1={pad.l} x2={W - pad.r} y1={y(f)} y2={y(f)} className="stroke-border" strokeWidth={1} />
            <text x={pad.l - 6} y={y(f) + 3} textAnchor="end" className="fill-muted-foreground font-mono text-[9px]">
              {f}
            </text>
          </g>
        ))}
        {[0, 1, 2].map((t) => (
          <text key={t} x={x(t)} y={H - 6} textAnchor="middle" className="fill-muted-foreground font-mono text-[9px]">
            {t} s
          </text>
        ))}
        <polyline points={pts} fill="none" className="stroke-primary" strokeWidth={1.5} strokeLinejoin="round" />
      </svg>
      <figcaption className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        Thrust, lb · traced from AeroTech&apos;s chart
      </figcaption>
    </figure>
  );
}
