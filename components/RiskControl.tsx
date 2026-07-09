'use client';

import React, { useId } from 'react';
import { RISK_LEVELS, RiskId } from '@/lib/model';
import { usePlan } from './PlanContext';

/**
 * The risk selector — a real radiogroup (fieldset + input[type=radio]),
 * so arrow keys, tab order and screen readers all work for free.
 * One instance in the projection explorer, one in the allocation section:
 * both write to the same PlanContext, so the whole page stays in sync.
 */
export default function RiskControl({ idPrefix }: { idPrefix: string }) {
  const uid = useId();
  const { risk, setRisk } = usePlan();
  const name = `${idPrefix}-risk-${uid}`;
  return (
    <fieldset className="riskset">
      <legend className="control-label">Risk level</legend>
      <div className="riskset-row" role="presentation">
        {RISK_LEVELS.map((r) => (
          <label key={r.id} className="riskopt" data-active={risk === r.id || undefined}>
            <input
              type="radio"
              name={name}
              value={r.id}
              checked={risk === r.id}
              onChange={() => setRisk(r.id as RiskId)}
            />
            <span>{r.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
