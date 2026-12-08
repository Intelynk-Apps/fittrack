"use client";

import { useId, useState } from "react";
import { formatShort } from "@/lib/domain/dates";
import type { ExerciseProgress } from "@/lib/domain/progress";

const W = 320;
const H = 140;
const PAD = { top: 12, right: 12, bottom: 22, left: 34 };
// Una sola serie en oro, sin leyenda; los colores salen de los tokens del tema.

function niceTicks(min: number, max: number, integer: boolean, count = 4): number[] {
  if (min === max) return [min];
  const span = max - min;
  const step = Math.pow(10, Math.floor(Math.log10(span / count)));
  const err = span / count / step;
  let nice = (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1) * step;
  if (integer) nice = Math.max(1, Math.round(nice));
  const ticks: number[] = [];
  for (let t = Math.ceil(min / nice) * nice; t <= max + 1e-9; t += nice) ticks.push(Math.round(t * 100) / 100);
  return ticks;
}

/**
 * Progreso de un ejercicio: peso por sesión (o repeticiones si es con peso
 * corporal). Una serie, un eje; detalle al pasar el dedo o el ratón.
 */
export function ProgressChart({ exercise }: { exercise: ExerciseProgress }) {
  const id = useId();
  const [hover, setHover] = useState<number | null>(null);
  const usesWeight = exercise.points.some((p) => p.weightKg > 0);
  const metric = (p: ExerciseProgress["points"][number]) => (usesWeight ? p.weightKg : p.reps);
  const unit = usesWeight ? "kg" : "reps";
  const pts = exercise.points;

  const values = pts.map(metric);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pad = lo === hi ? Math.max(1, lo * 0.1) : (hi - lo) * 0.15;
  const yMin = Math.max(0, lo - pad);
  const yMax = hi + pad;
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (pts.length === 1 ? innerW / 2 : (i / (pts.length - 1)) * innerW);
  const y = (v: number) => PAD.top + innerH - ((v - yMin) / (yMax - yMin)) * innerH;
  const ticks = niceTicks(yMin, yMax, !usesWeight);
  const path = pts.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(metric(p)).toFixed(1)}`).join(" ");
  const active = hover !== null ? pts[hover] : null;

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    let best = 0;
    pts.forEach((_, i) => {
      if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i;
    });
    setHover(best);
  }

  const change = usesWeight ? exercise.weightChangeKg : exercise.repsChange;

  return (
    <figure className="rounded-xl border border-line p-4">
      <figcaption className="mb-2 flex items-start justify-between gap-3">
        <span className="font-semibold text-ink">{exercise.name}</span>
        <span className="text-right">
          <span className="numeral block text-2xl leading-none font-semibold text-ink">
            {usesWeight ? `${exercise.last.weightKg} kg` : `${exercise.last.reps} reps`}
          </span>
          <span className="text-xs text-muted">
            {exercise.last.sets}×{exercise.last.reps}
            {pts.length > 1 && change !== 0 && (
              <span className={`ml-1.5 font-semibold ${change > 0 ? "text-good" : "text-warn"}`}>
                {change > 0 ? "+" : "−"}{Math.abs(change)} {unit}
              </span>
            )}
          </span>
        </span>
      </figcaption>
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full touch-none select-none"
          role="img"
          aria-labelledby={`${id}-desc`}
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHover(null)}
        >
          <desc id={`${id}-desc`}>
            {`${exercise.name}: ${unit} por sesión, de ${metric(exercise.first)} a ${metric(exercise.last)} en ${pts.length} sesiones.`}
          </desc>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="stroke-line" strokeWidth={1} />
              <text x={PAD.left - 6} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize={10} className="fill-muted">{t}</text>
            </g>
          ))}
          <text x={PAD.left} y={H - 6} fontSize={10} className="fill-muted">{formatShort(pts[0].date)}</text>
          {pts.length > 1 && (
            <text x={W - PAD.right} y={H - 6} textAnchor="end" fontSize={10} className="fill-muted">{formatShort(pts[pts.length - 1].date)}</text>
          )}
          {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + innerH} className="stroke-line-strong" strokeWidth={1} strokeDasharray="3 3" />}
          <path d={path} fill="none" className="stroke-gold" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {pts.map((p, i) => (
            <circle key={p.date} cx={x(i)} cy={y(metric(p))} r={hover === i ? 5.5 : 4} className="fill-gold stroke-surface" strokeWidth={2} />
          ))}
        </svg>
        {active && hover !== null && (
          <div
            className={`pointer-events-none absolute top-0 rounded-lg ${hover === 0 && pts.length > 1 ? "" : hover === pts.length - 1 && pts.length > 1 ? "-translate-x-full" : "-translate-x-1/2"} border border-chrome-line bg-chrome px-2 py-1 text-xs whitespace-nowrap text-chrome-ink`}
            style={{ left: `${(x(hover) / W) * 100}%` }}
          >
            {formatShort(active.date)}: {active.sets}×{active.reps}{usesWeight ? `, ${active.weightKg} kg` : ""}
          </div>
        )}
      </div>
      <details className="mt-1 text-xs text-muted">
        <summary className="cursor-pointer text-muted hover:text-ink">Ver las {pts.length} sesiones</summary>
        <table className="mt-1 w-full">
          <thead className="text-left text-muted"><tr><th className="font-medium">Fecha</th><th className="text-right font-medium">Series×Reps</th><th className="text-right font-medium">Kg</th><th className="text-right font-medium">Volumen</th></tr></thead>
          <tbody>
            {[...pts].reverse().map((p) => (
              <tr key={p.date}><td>{formatShort(p.date)}</td><td className="text-right tabular-nums">{p.sets}×{p.reps}</td><td className="text-right tabular-nums">{p.weightKg}</td><td className="text-right tabular-nums">{p.volume}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
