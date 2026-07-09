'use client';

import React from 'react';
import { useClientOnly, useInView, useReducedMotion } from '@/lib/hooks';

/**
 * The smoothing engine, drawn as a diagram: twelve irregular months of income
 * flow into the meridian line and come out the other side as a flat salary,
 * a tax pot and a buffer. Bars/fills animate in on reveal; particles ride the
 * flow paths via SMIL. Reduced motion → final state, no particles.
 */

// a believable year of freelance income, in $k (deterministic — no Math.random)
const MONTHS_IN = [4.2, 1.1, 6.8, 2.9, 0.6, 5.4, 3.1, 7.5, 1.8, 4.9, 2.2, 6.3];
const AVG = MONTHS_IN.reduce((a, b) => a + b, 0) / 12; // ≈ 3.9

const IN_X = 36;
const IN_W = 20;
const IN_STEP = 26;
const BASE_Y = 268;
const SCALE = 24; // px per $k

const FLOW_PATHS = [
  'M 352 176 C 420 176, 430 96, 492 96',
  'M 352 176 C 420 176, 430 208, 492 208',
  'M 352 176 C 420 176, 430 300, 492 300',
];

export default function PotsFlow() {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.35 });
  const reduced = useReducedMotion();
  const mounted = useClientOnly();
  const particles = mounted && !reduced && inView;

  return (
    <div ref={ref} className={`pots panel ${inView ? 'live' : ''}`}>
      <svg
        viewBox="0 0 760 400"
        role="img"
        aria-label="Diagram: twelve months of irregular freelance income flow through Meridian and come out as a steady monthly salary, a tax pot holding 25% of income, and a cash buffer covering 2.1 months."
      >
        {/* ---- money in ---- */}
        <text x={IN_X} y="40" className="d-kicker num">MONEY IN</text>
        <text x={IN_X} y="58" className="d-sub">12 months of freelance income</text>
        <text x={IN_X + 11 * IN_STEP + IN_W} y="40" textAnchor="end" className="d-note d-avg-label num">
          ---- AVG ${AVG.toFixed(1)}K/MO
        </text>
        {MONTHS_IN.map((v, i) => (
          <rect
            key={i}
            x={IN_X + i * IN_STEP}
            y={BASE_Y - v * SCALE}
            width={IN_W}
            height={v * SCALE}
            className="bar-in grow"
            style={{ transitionDelay: `${i * 45}ms` }}
          />
        ))}
        {/* average line over the in-bars */}
        <line
          x1={IN_X}
          x2={IN_X + 11 * IN_STEP + IN_W}
          y1={BASE_Y - AVG * SCALE}
          y2={BASE_Y - AVG * SCALE}
          className="d-avg"
        />
        <text x={IN_X} y={BASE_Y + 24} className="d-note dim2">
          {'J F M A M J J A S O N D'.split(' ').map((m, i) => (
            <tspan key={i} x={IN_X + i * IN_STEP + IN_W / 2} textAnchor="middle">
              {m}
            </tspan>
          ))}
        </text>

        {/* ---- the meridian ---- */}
        <line x1="352" y1="64" x2="352" y2="336" className="d-meridian" />
        <rect x="345" y="169" width="14" height="14" transform="rotate(45 352 176)" className="d-node" />
        <text x="352" y="356" textAnchor="middle" className="d-kicker chartreuse num">
          THE MERIDIAN
        </text>
        <text x="352" y="374" textAnchor="middle" className="d-sub">
          tax first · salary second · overflow invested
        </text>

        {/* connector from bars to node */}
        <path d="M 328 176 L 345 176" className="d-flow" />
        {FLOW_PATHS.map((d, i) => (
          <path key={i} d={d} className="d-flow" />
        ))}

        {/* particles — SMIL, only rendered when animating */}
        {particles &&
          FLOW_PATHS.map((d, i) =>
            [0, 1].map((k) => (
              <circle key={`${i}-${k}`} r="3" className="d-dot" aria-hidden="true">
                <animateMotion
                  dur="2.6s"
                  repeatCount="indefinite"
                  begin={`${i * 0.45 + k * 1.3}s`}
                  path={d}
                />
              </circle>
            )),
          )}

        {/* ---- out 1: salary ---- */}
        <text x="492" y="72" className="d-kicker num">SALARY OUT</text>
        <text x="700" y="72" textAnchor="end" className="d-note num chartreuse">$3,400/MO</text>
        {MONTHS_IN.map((_, i) => (
          <rect
            key={i}
            x={492 + i * 17.4}
            y={84}
            width={12}
            height={26}
            className="bar-out grow"
            style={{ transitionDelay: `${350 + i * 35}ms` }}
          />
        ))}
        <text x="492" y="130" className="d-sub">the same number, every month</text>

        {/* ---- out 2: tax pot ---- */}
        <text x="492" y="188" className="d-kicker num">TAX POT</text>
        <text x="700" y="188" textAnchor="end" className="d-note num">25% SKIMMED</text>
        <rect x="492" y="196" width="208" height="18" rx="2" className="pot-track" />
        <rect x="492" y="196" width="208" height="18" rx="2" className="pot-fill fill-tax" />
        <text x="492" y="236" className="d-sub">
          $9,180 set aside for quarterly estimates
        </text>

        {/* ---- out 3: buffer ---- */}
        <text x="492" y="280" className="d-kicker num">BUFFER</text>
        <text x="700" y="280" textAnchor="end" className="d-note num">2.1 MONTHS</text>
        <rect x="492" y="288" width="208" height="18" rx="2" className="pot-track" />
        <rect x="492" y="288" width="208" height="18" rx="2" className="pot-fill fill-buffer" />
        <text x="492" y="328" className="d-sub">
          lean months draw here; past 3 months, invested
        </text>
      </svg>
    </div>
  );
}
