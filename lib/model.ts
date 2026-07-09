// Meridian projection + portfolio model.
// Illustrative only — a lognormal closed-form approximation, not real Monte Carlo.

export type RiskId = 'conservative' | 'balanced' | 'growth' | 'aggressive';

export interface Holding {
  name: string;
  ticker: string;
  expense: number; // expense ratio, %
}

export interface RiskLevel {
  id: RiskId;
  label: string;
  /** expected nominal annual return (decimal) */
  mu: number;
  /** annualized volatility (decimal) */
  sigma: number;
  /** plain-language description — the anti-jargon line */
  copy: string;
  /** weights across HOLDINGS, must sum to 1 */
  weights: number[];
}

export const HOLDINGS: Holding[] = [
  { name: 'US total market', ticker: 'VTI', expense: 0.03 },
  { name: 'Developed international', ticker: 'VEA', expense: 0.05 },
  { name: 'Emerging markets', ticker: 'VWO', expense: 0.08 },
  { name: 'US aggregate bonds', ticker: 'BND', expense: 0.03 },
  { name: 'Short-term TIPS', ticker: 'VTIP', expense: 0.04 },
  { name: 'Real estate', ticker: 'VNQ', expense: 0.13 },
];

export const RISK_LEVELS: RiskLevel[] = [
  {
    id: 'conservative',
    label: 'Conservative',
    mu: 0.046,
    sigma: 0.06,
    copy: 'Mostly bonds. Smaller swings, smaller upside — for money you may need within a few years.',
    weights: [0.22, 0.08, 0.02, 0.42, 0.2, 0.06],
  },
  {
    id: 'balanced',
    label: 'Balanced',
    mu: 0.062,
    sigma: 0.1,
    copy: 'Roughly 60/40. A middle path: real growth, without the full stomach-drop of an all-stock year.',
    weights: [0.34, 0.16, 0.06, 0.26, 0.1, 0.08],
  },
  {
    id: 'growth',
    label: 'Growth',
    mu: 0.074,
    sigma: 0.14,
    copy: 'About 80% stocks. Built for decade-plus horizons; expect some ugly quarters on the way.',
    weights: [0.44, 0.2, 0.08, 0.14, 0.04, 0.1],
  },
  {
    id: 'aggressive',
    label: 'Aggressive',
    mu: 0.083,
    sigma: 0.17,
    copy: 'Nearly all stocks. The bumpiest ride and, historically, the longest reach. Only for patient money.',
    weights: [0.52, 0.24, 0.1, 0.02, 0.02, 0.1],
  },
];

export const riskById = (id: RiskId): RiskLevel =>
  RISK_LEVELS.find((r) => r.id === id) ?? RISK_LEVELS[1];

export const START_AGE = 30;
export const END_AGE = 65;
export const YEARS = END_AGE - START_AGE;

/** z-scores for the 10th / 50th / 90th percentiles */
const Z10 = -1.2816;
const Z90 = 1.2816;

/**
 * Future value of a monthly contribution stream at annual rate `cagr`,
 * compounded monthly, contributions at month end.
 */
function fv(monthly: number, cagr: number, years: number): number {
  const r = Math.pow(1 + cagr, 1 / 12) - 1;
  const n = years * 12;
  if (Math.abs(r) < 1e-9) return monthly * n;
  return monthly * ((Math.pow(1 + r, n) - 1) / r);
}

/**
 * Percentile path: model portfolio growth as lognormal. The p-th percentile
 * of the *annualized* return over t years is
 *   exp(m − s²/2 + z·s/√t) − 1
 * so the band is wide early in relative terms and compounds outward in dollars.
 */
function percentilePath(monthly: number, mu: number, sigma: number, z: number): number[] {
  const m = Math.log(1 + mu); // continuous drift
  const out: number[] = [0];
  for (let t = 1; t <= YEARS; t++) {
    const cagr = Math.exp(m - (sigma * sigma) / 2 + (z * sigma) / Math.sqrt(t)) - 1;
    out.push(fv(monthly, cagr, t));
  }
  return out;
}

export interface Projection {
  p10: number[];
  p50: number[];
  p90: number[];
  contributed: number[];
}

export function project(monthly: number, risk: RiskLevel): Projection {
  const contributed: number[] = [];
  for (let t = 0; t <= YEARS; t++) contributed.push(monthly * 12 * t);
  return {
    p10: percentilePath(monthly, risk.mu, risk.sigma, Z10),
    p50: percentilePath(monthly, risk.mu, risk.sigma, 0),
    p90: percentilePath(monthly, risk.mu, risk.sigma, Z90),
    contributed,
  };
}

/* ---------- formatting (all numerals set in JetBrains Mono, tabular) ---------- */

export function fmtUSD(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-US');
}

/** $1.24M / $487k / $920 — compact, for readouts and axis labels */
export function fmtCompact(n: number): string {
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(n >= 1e7 ? 1 : 2) + 'M';
  if (n >= 1e3) return '$' + Math.round(n / 1e3) + 'k';
  return '$' + Math.round(n);
}

export function fmtPct(n: number, dp = 0): string {
  return (n * 100).toFixed(dp) + '%';
}

/** blended expense ratio for a risk level, in bps */
export function blendedFeeBps(risk: RiskLevel): number {
  const pct = risk.weights.reduce((acc, w, i) => acc + w * HOLDINGS[i].expense, 0);
  return Math.round(pct * 100);
}

/** equities share (stocks + real estate) for the donut center */
export function equityShare(risk: RiskLevel): number {
  return risk.weights[0] + risk.weights[1] + risk.weights[2] + risk.weights[5];
}
