'use client';

import React, { useMemo, useState } from 'react';
import { HOLDINGS, blendedFeeBps, equityShare, fmtPct, riskById } from '@/lib/model';
import { useTweenedValues } from '@/lib/hooks';
import { usePlan } from './PlanContext';
import RiskControl from './RiskControl';

const R = 118;
const C = 2 * Math.PI * R;
const GAP = C * 0.012; // visual gap between segments
const COLORS = ['var(--chartreuse)', '#9fd8e8', '#5f9ec0', '#3e6a85', '#2b4d63', '#93a7b8'];

export default function AllocationDonut() {
  const { risk } = usePlan();
  const level = riskById(risk);
  const [active, setActive] = useState<number | null>(null);

  const weights = useTweenedValues(level.weights, 720);
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  const equities = useTweenedValues(useMemo(() => [equityShare(level)], [level]), 720)[0];

  let acc = 0;
  const segs = weights.map((w, i) => {
    const len = Math.max((w / total) * C - GAP, 0.5);
    const seg = { i, len, offset: -(acc * C + GAP / 2) };
    acc += w / total;
    return seg;
  });

  const feeBps = blendedFeeBps(level);

  return (
    <div className="alloc panel">
      <div className="alloc-donut-wrap">
        <svg
          viewBox="0 0 320 320"
          className="donut"
          role="img"
          aria-label={`${level.label} portfolio: ${HOLDINGS.map((h, i) => `${h.name} ${fmtPct(level.weights[i])}`).join(', ')}.`}
        >
          <g transform="rotate(-90 160 160)">
            {segs.map((s) => (
              <circle
                key={s.i}
                cx="160"
                cy="160"
                r={R}
                fill="none"
                stroke={COLORS[s.i]}
                strokeWidth={active === s.i ? 40 : 30}
                strokeDasharray={`${s.len} ${C}`}
                strokeDashoffset={s.offset}
                className={`donut-seg ${active !== null && active !== s.i ? 'is-dim' : ''}`}
                onMouseEnter={() => setActive(s.i)}
                onMouseLeave={() => setActive(null)}
              />
            ))}
          </g>
          <text x="160" y="150" textAnchor="middle" className="donut-big num">
            {fmtPct(equities)}
          </text>
          <text x="160" y="174" textAnchor="middle" className="donut-sub">
            equities
          </text>
          <text x="160" y="196" textAnchor="middle" className="donut-risk num">
            {level.label.toUpperCase()}
          </text>
        </svg>
        <p className="alloc-copy">{level.copy}</p>
      </div>

      <div className="alloc-detail">
        <RiskControl idPrefix="alloc" />
        <table className="alloc-table">
          <thead>
            <tr>
              <th scope="col">Fund</th>
              <th scope="col" className="num">Ticker</th>
              <th scope="col" className="num">Weight</th>
              <th scope="col" className="num">Expense</th>
            </tr>
          </thead>
          <tbody>
            {HOLDINGS.map((h, i) => (
              <tr
                key={h.ticker}
                className={active !== null && active !== i ? 'is-dim' : ''}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
              >
                <td>
                  <span className="chip" style={{ background: COLORS[i] }} aria-hidden="true" />
                  {h.name}
                </td>
                <td className="num dim">{h.ticker}</td>
                <td className="num">{fmtPct(weights[i] / total)}</td>
                <td className="num dim">{h.expense.toFixed(2)}%</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2}>Blended fund fee</td>
              <td className="num" colSpan={2}>
                ≈ {feeBps} bps / yr
              </td>
            </tr>
          </tfoot>
        </table>
        <p className="disclaimer">
          Illustrative funds and weights. Rebalanced automatically when any sleeve drifts more
          than 3% from target — checked daily, traded rarely.
        </p>
      </div>
    </div>
  );
}
