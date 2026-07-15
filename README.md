<!-- parable:beautified -->
<div align="center">

<h1>Meridian</h1>

<p><strong>Robo-advisor for freelancers — live projection fan + allocation donut.</strong></p>

<p>
  <a href="https://bswxyz.github.io/meridian-advisor/"><img alt="Live demo" src="https://img.shields.io/badge/demo-live-8b5cf6?style=flat-square&labelColor=1a1a1a"></a>
  <img alt="Family" src="https://img.shields.io/badge/family-Parable-ec4899?style=flat-square&labelColor=1a1a1a">
  <img alt="Stack" src="https://img.shields.io/badge/stack-Next.js-f5a623?style=flat-square&labelColor=1a1a1a">
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square&labelColor=1a1a1a"></a>
</p>

<p>
  <a href="https://bswxyz.github.io/meridian-advisor/"><b>Live demo</b></a>
  &nbsp;·&nbsp;
  <a href="https://bswxyz.github.io/meridian-advisor/guide/">Build notes</a>
  &nbsp;·&nbsp;
  <a href="https://parable-three.vercel.app/templates">More templates</a>
</p>

<a href="https://bswxyz.github.io/meridian-advisor/">
  <img src=".github/preview.jpg" alt="Meridian — live preview" width="100%">
</a>

</div>

**Use this template** — copy the source into a new project:

```bash
npx degit bswxyz/meridian-advisor my-app
```



A robo-advisor concept for freelancers and gig workers — income smoothing, an automatic tax
pot, and a rebalanced ETF portfolio, sold through one live projection chart. Part of the
[Parable 25 design showcase](https://parable-three.vercel.app).

---

## The concept

Freelancers earn enough; it just arrives in the wrong order. Meridian is a robo-advisor whose
actual product is a payroll department in software: it skims tax the moment income lands, pays
you the same salary every month from a buffer, and invests the overflow in a low-fee ETF
portfolio matched to a risk level. The site proves the feeling with a projection explorer —
a contribution slider and risk control driving a live percentile fan chart with an honest
"a model, not a promise" readout — plus an allocation donut that re-weights with risk, and a
flow diagram of twelve chaotic months becoming a flat salary line.

## Design system

- **Palette (Swiss-grid fintech):** `--bg:#0c1b2a` navy · `--panel:#10222f` · `--ink:#eaf1f6` ·
  `--dim:#93a7b8` · `--faint:#54687a` · `--chartreuse:#d6f24e` (the single accent) ·
  `--line:rgba(234,241,246,.10)`. A visible 12-column hairline grid sits behind everything;
  section rules carry crosshair `+` marks; strict alignment throughout.
- **Type:** `Space Grotesk` (display) · `Inter` (body) · `JetBrains Mono` for **every numeral**
  with `font-variant-numeric: tabular-nums` — readouts roll like odometers without jitter.
  Self-hosted via `next/font`.
- **Signature motion:** one settle curve, `cubic-bezier(.17,.84,.19,1)`, mirrored in JS as
  `1 − (1−t)^4.2` so SVG tweens and CSS transitions land identically. Clipped-line hero intro,
  IntersectionObserver reveals, count-up stats — all gated behind an `html.js` class and fully
  disabled under `prefers-reduced-motion` (charts render final state).
- **Why it fits:** a product that promises order out of chaos should look like order — grid
  lines you can see, one accent used sparingly, numbers that never wobble.

## Stack

- **Next.js 14 (App Router, TypeScript) with `output: 'export'`** — static HTML out, React
  state in. The page is genuinely stateful (two controls drive three visualizations through a
  shared context), which is why this one is a React build rather than vanilla.
- **No chart library and no images.** The projection fan, allocation donut and pots diagram
  are hand-rolled React SVG; animations are one `requestAnimationFrame` tween hook.
- `basePath: '/meridian-advisor'` + `trailingSlash: true` for GitHub Pages project-site URLs;
  the export is copied to `docs/` and served from the `main` branch.

## Running it locally

```bash
git clone https://github.com/bswxyz/meridian-advisor
cd meridian-advisor
npm install
npm run dev
# open http://localhost:3000/meridian-advisor  ← note the basePath
```

Static build: `npm run build` → the exported site lands in `out/` (with `.nojekyll`).

## Structure

```
app/layout.tsx            fonts (next/font), metadata, .js gate, the fixed grid layer
app/page.tsx              all sections; server-rendered copy, client islands for charts
app/guide/page.tsx        the "how it was built" write-up (→ /guide/)
app/globals.css           design tokens in :root, full component styles, breakpoints, a11y
components/PlanContext    shared monthly-contribution + risk state (one instrument, not widgets)
components/ProjectionExplorer  the fan chart: slider + radiogroup + tweened SVG percentiles
components/AllocationDonut     re-weighting donut arcs + ETF drill rows
components/PotsFlow            income-smoothing diagram (SMIL particles, reveal-animated fills)
components/TrustBand           count-up stats
lib/model.ts              projection math (lognormal percentile approximation), portfolio data
lib/hooks.ts              useReducedMotion / useInView / useTweenedValues / useCountUp
```

## Demo vs. real — what a production version would need

This is an intentionally-scoped design demo. What's **illustrative/mocked** today:

- **All projections are a closed-form lognormal approximation** — real advice requires actual
  Monte Carlo simulation over historical/forward-looking capital-market assumptions, sequence-
  of-returns risk, and inflation adjustment. The percentile fan here is honest about being a
  model, but it is still a model chosen for a static site.
- **No brokerage, no custody, no KYC.** A real robo-advisor needs a broker-dealer integration
  (or to be one), identity verification, ACH rails, and SIPC-insured custody.
- **The tax pot math is a flat 25%** — production needs real federal/state estimated-tax
  calculation from actual income and filing status.
- **ETF list, weights, fees, and every trust-band stat are invented.** Live portfolios need
  real fund data, drift-based rebalancing against actual positions, and performance reporting.
- **No compliance layer.** A shippable version requires SEC/FINRA registration, marketing-rule
  compliant performance claims, Form ADV disclosures, and a lot more disclaimer than one line.
- **No auth or accounts** — the "Start free" buttons are the demo's edge.

What's **real** and reusable as-is: the projection/donut/pots rendering and animation system,
the shared-state architecture, the accessible control patterns (real range input + real
radiogroup), the reduced-motion strategy, and the entire visual system.

## License

[MIT](LICENSE). Design & build by **Parable**. No photographic assets —
every visual is React-rendered SVG/CSS.
