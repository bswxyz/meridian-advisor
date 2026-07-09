'use client';

import React, { createContext, useContext, useMemo, useState } from 'react';
import { RiskId } from '@/lib/model';

interface PlanState {
  monthly: number;
  risk: RiskId;
  setMonthly: (n: number) => void;
  setRisk: (r: RiskId) => void;
}

const PlanCtx = createContext<PlanState | null>(null);

export function PlanProvider({ children }: { children: React.ReactNode }) {
  const [monthly, setMonthly] = useState(900);
  const [risk, setRisk] = useState<RiskId>('growth');
  const value = useMemo(() => ({ monthly, risk, setMonthly, setRisk }), [monthly, risk]);
  return <PlanCtx.Provider value={value}>{children}</PlanCtx.Provider>;
}

export function usePlan(): PlanState {
  const ctx = useContext(PlanCtx);
  if (!ctx) throw new Error('usePlan must be used inside <PlanProvider>');
  return ctx;
}
