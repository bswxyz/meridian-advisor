'use client';

import React from 'react';
import { useCountUp, useInView } from '@/lib/hooks';

const STATS: { value: number; format: (n: number) => string; label: string }[] = [
  { value: 184, format: (n) => `$${Math.round(n)}M`, label: 'assets modeled in the demo' },
  { value: 25, format: (n) => `${Math.round(n)} bps`, label: 'flat management fee' },
  { value: 365, format: (n) => `${Math.round(n)}`, label: 'rebalance checks per year' },
  { value: 99.98, format: (n) => `${n.toFixed(2)}%`, label: 'uptime, trailing 12 months' },
];

function Stat({ stat, run }: { stat: (typeof STATS)[number]; run: boolean }) {
  const v = useCountUp(stat.value, run, 1500);
  return (
    <div className="stat">
      <span className="stat-value num">{stat.format(v)}</span>
      <span className="stat-label">{stat.label}</span>
    </div>
  );
}

export default function TrustBand() {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.4 });
  return (
    <div ref={ref} className="trust-grid">
      {STATS.map((s) => (
        <Stat key={s.label} stat={s} run={inView} />
      ))}
    </div>
  );
}
