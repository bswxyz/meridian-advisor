'use client';

import React, { useMemo, useState } from 'react';
import {
  END_AGE,
  START_AGE,
  YEARS,
  fmtCompact,
  fmtUSD,
  project,
  riskById,
} from '@/lib/model';
import { useClientOnly, useTweenedValues } from '@/lib/hooks';
import { usePlan } from './PlanContext';
import RiskControl from './RiskControl';

/* chart geometry (viewBox units) */
const W = 720;
const H = 380;
const PAD = { top: 18, right: 64, bottom: 34, left: 10 };
const IW = W - PAD.left - PAD.right;
const IH = H - PAD.top - PAD.bottom;

function niceCeil(v: number): number {
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / exp;
  const steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const nice = steps.find((s) => f <= s) ?? 10;
  return nice * exp;
}

export default function ProjectionExplorer() {
  const { monthly, setMonthly, risk } = usePlan();
  const level = riskById(risk);
  const mounted = useClientOnly();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  /* targets: recomputed on every input change, then tweened as one array */
  const targets = useMemo(() => {
    const p = project(monthly, level);
    const yMax = niceCeil(p.p90[YEARS] * 1.06);
    return [...p.p10, ...p.p50, ...p.p90, ...p.contributed, yMax];
  }, [monthly, level]);

  const v = useTweenedValues(targets, 760);
  const N = YEARS + 1;
  const p10 = v.slice(0, N);
  const p50 = v.slice(N, 2 * N);
  const p90 = v.slice(2 * N, 3 * N);
  const contributed = v.slice(3 * N, 4 * N);
  const yMax = v[4 * N] || 1;

  const x = (i: number) => PAD.left + (i / YEARS) * IW;
  const y = (val: number) => PAD.top + IH - (Math.min(val, yMax * 1.02) / yMax) * IH;

  const line = (series: number[]) =>
    series.map((val, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(2)},${y(val).toFixed(2)}`).join('');

  const band =
    p90.map((val, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(2)},${y(val).toFixed(2)}`).join('') +
    p10
      .slice()
      .reverse()
      .map((val, i) => `L${x(YEARS - i).toFixed(2)},${y(val).toFixed(2)}`)
      .join('') +
    'Z';

  const median65 = p50[YEARS];
  const low65 = p10[YEARS];
  const high65 = p90[YEARS];
  const putIn = contributed[YEARS];

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((px - PAD.left) / IW) * YEARS);
    setHoverIdx(i >= 1 && i <= YEARS ? i : null);
  };

  const gridFracs = [0.25, 0.5, 0.75, 1];
  const ageTicks = [30, 35, 40, 45, 50, 55, 60, 65];

  return (
    <div className="explorer panel" id="projection">
      <div className="explorer-head">
        <p className="kicker">Projection explorer · ages {START_AGE}–{END_AGE}</p>
        <div className="explorer-readout" aria-live="polite">
          <span className="readout-label">At {END_AGE} you&rsquo;d have</span>
          <span className="readout-value num">≈ {fmtUSD(median65)}</span>
          <span className="readout-band num">
            {fmtCompact(low65)} – {fmtCompact(high65)} · 10th–90th percentile
          </span>
        </div>
      </div>

      <div className="explorer-chart">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Projected portfolio value from age ${START_AGE} to ${END_AGE} at $${monthly} per month, ${level.label} risk. Median outcome ${fmtUSD(median65)}; 10th to 90th percentile range ${fmtCompact(low65)} to ${fmtCompact(high65)}.`}
          onPointerMove={onMove}
          onPointerLeave={() => setHoverIdx(null)}
        >
          {/* horizontal grid + right-hand labels */}
          {gridFracs.map((f) => (
            <g key={f}>
              <line
                x1={PAD.left}
                x2={PAD.left + IW}
                y1={y(yMax * f)}
                y2={y(yMax * f)}
                className="chart-grid"
              />
              <text x={PAD.left + IW + 8} y={y(yMax * f) + 4} className="chart-tick num">
                {fmtCompact(yMax * f)}
              </text>
            </g>
          ))}
          {/* baseline + age ticks */}
          <line x1={PAD.left} x2={PAD.left + IW} y1={PAD.top + IH} y2={PAD.top + IH} className="chart-axis" />
          {ageTicks.map((age) => (
            <text
              key={age}
              x={x(age - START_AGE)}
              y={PAD.top + IH + 22}
              textAnchor="middle"
              className="chart-tick num"
            >
              {age}
            </text>
          ))}

          {/* percentile fan */}
          <path d={band} className="fan-band" />
          <path d={line(p90)} className="fan-edge" />
          <path d={line(p10)} className="fan-edge" />
          {/* contributions — the honesty line */}
          <path d={line(contributed)} className="fan-contrib" />
          {/* median */}
          <path d={line(p50)} className="fan-median" />
          <circle cx={x(YEARS)} cy={y(median65)} r="4.5" className="fan-dot" />

          {/* pointer crosshair (client-only, decorative) */}
          {mounted && hoverIdx !== null && (
            <g aria-hidden="true" className="crosshair">
              <line x1={x(hoverIdx)} x2={x(hoverIdx)} y1={PAD.top} y2={PAD.top + IH} />
              <circle cx={x(hoverIdx)} cy={y(p50[hoverIdx])} r="3.5" />
              <g
                transform={`translate(${Math.min(x(hoverIdx) + 10, PAD.left + IW - 128)},${Math.max(y(p50[hoverIdx]) - 44, PAD.top)})`}
              >
                <rect width="128" height="38" rx="4" className="crosshair-card" />
                <text x="10" y="16" className="crosshair-age num">
                  AGE {START_AGE + hoverIdx}
                </text>
                <text x="10" y="30" className="crosshair-val num">
                  {fmtCompact(p50[hoverIdx])} median
                </text>
              </g>
            </g>
          )}
        </svg>

        <div className="chart-legend" aria-hidden="true">
          <span className="lg lg-median">median</span>
          <span className="lg lg-band">10th–90th percentile</span>
          <span className="lg lg-contrib">what you put in ({fmtCompact(putIn)})</span>
        </div>
      </div>

      <div className="explorer-controls">
        <div className="control">
          <div className="control-head">
            <label className="control-label" htmlFor="contrib">
              Monthly contribution
            </label>
            <output className="control-value num" htmlFor="contrib">
              {fmtUSD(monthly)}/mo
            </output>
          </div>
          <input
            id="contrib"
            type="range"
            min={100}
            max={4000}
            step={50}
            value={monthly}
            onChange={(e) => setMonthly(Number(e.target.value))}
            aria-describedby="contrib-note"
          />
          <div className="control-scale num" aria-hidden="true">
            <span>$100</span>
            <span>$4,000</span>
          </div>
        </div>

        <RiskControl idPrefix="explorer" />
      </div>

      <p className="disclaimer" id="contrib-note">
        A model, not a promise. Median and band come from a lognormal approximation of market
        returns ({fmtCompact(monthly * 12)}/yr contributed, {level.label.toLowerCase()} mix,
        net of fund fees). Markets don&rsquo;t owe anyone the median.
      </p>
    </div>
  );
}
