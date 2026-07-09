import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'How Meridian was built — the guide',
  description:
    'Build notes for Meridian: a Next.js static-export robo-advisor concept with a live projection fan chart, an animated allocation donut, and a Swiss-grid identity.',
};

export default function Guide() {
  return (
    <div className="guide-wrap">
      <div className="guide-top">
        <Link href="/">← Meridian</Link>
        <span>THE GUIDE · HOW IT WAS BUILT</span>
      </div>

      <span className="guide-ey">Design showcase · build notes</span>
      <h1>
        A paycheck with <em>percentiles.</em>
      </h1>
      <p className="guide-sub">
        Meridian is a robo-advisor concept for freelancers, built as a Next.js static export.
        Everything you see is React-rendered SVG and CSS — no images, no chart library. The whole
        pitch rides on one interactive chart and two supporting diagrams.
      </p>

      <h2>The idea</h2>
      <p>
        Freelancers don&rsquo;t have a payroll department, so three jobs go undone: tax gets set
        aside <em>after</em> it&rsquo;s spent, income arrives in the wrong order, and investing
        waits for a &ldquo;stable month&rdquo; that never comes. Meridian&rsquo;s pitch is that
        software can be the payroll department. The site had to make that <strong>feel</strong>{' '}
        mechanical and trustworthy, so the identity is Swiss: a visible 12-column hairline grid,
        one accent (chartreuse on navy), and every numeral in tabular JetBrains Mono. The voice
        stays anti-jargon — &ldquo;a steady paycheck, invented from an unsteady one.&rdquo;
      </p>
      <p>
        The interaction research came from shipped products on Mobbin: Quicken&rsquo;s retirement
        fan with High/Expected/Low bands, Acorns&rsquo; risk donut with drill rows, Nutmeg&rsquo;s
        plain-language risk levels, and Monzo&rsquo;s salary sorter for the pots diagram.
      </p>

      <h2>The stack</h2>
      <ul>
        <li>
          <strong>Next.js 14 (App Router) with <code>output: &lsquo;export&rsquo;</code>.</strong>{' '}
          GitHub Pages serves static files only, so the build emits plain HTML to{' '}
          <code>out/</code>. React is the right tool here because the page is genuinely stateful:
          two controls drive three visualizations through shared context.
        </li>
        <li>
          <strong>The Pages recipe:</strong> <code>basePath: &lsquo;/meridian-advisor&rsquo;</code>{' '}
          + <code>assetPrefix</code> + <code>trailingSlash: true</code> in{' '}
          <code>next.config.mjs</code>, then copy <code>out/</code> to <code>docs/</code> and point
          Pages at <code>main /docs</code>. A <code>.nojekyll</code> file stops Jekyll from eating
          the <code>_next/</code> directory.
        </li>
        <li>
          <strong>No chart library, no images.</strong> The fan chart, donut and flow diagram are
          hand-rolled SVG. Total JS shipped stays small, and every pixel obeys the design tokens.
        </li>
        <li>
          <strong>Space Grotesk / Inter / JetBrains Mono</strong> via <code>next/font</code> —
          self-hosted at build time, so the static export has zero runtime font dependencies.
        </li>
      </ul>

      <h2>Signature technique #1 — the projection fan</h2>
      <p>
        The centerpiece is a contribution slider + risk radiogroup driving a percentile fan. Real
        robo-advisors run Monte Carlo; a static site shouldn&rsquo;t pretend to. Instead Meridian
        uses the closed-form lognormal approximation: if portfolio returns have expected drift{' '}
        <code>m</code> and volatility <code>s</code>, the p-th percentile of the{' '}
        <em>annualized</em> return over <code>t</code> years is
      </p>
      <pre>
        <code>{`// percentile of CAGR after t years, z = ±1.2816 for p10/p90
const cagr = Math.exp(m - (s * s) / 2 + (z * s) / Math.sqrt(t)) - 1;

// future value of the monthly contribution stream at that rate
const r = Math.pow(1 + cagr, 1 / 12) - 1;
const value = monthly * ((Math.pow(1 + r, 12 * t) - 1) / r);`}</code>
      </pre>
      <p>
        Evaluate that for <code>z = −1.28, 0, +1.28</code> across 35 years and you get three
        series: the 10th percentile, the median, and the 90th — a fan that&rsquo;s honest about
        uncertainty (wide in relative terms early, compounding outward in dollars). The band is
        one SVG path: the p90 series drawn forward, the p10 series drawn back, closed with{' '}
        <code>Z</code>.
      </p>
      <p>
        The animation is a single hook. Every input change recomputes target arrays; the hook
        tweens the <em>previous</em> values toward them with rAF and the site&rsquo;s signature
        settle, and the readout, axis labels and paths all re-render from the same tweened array —
        so the &ldquo;at 65 you&rsquo;d have&rdquo; number rolls like an odometer in sync with the
        chart:
      </p>
      <pre>
        <code>{`export const settle = (t) => 1 - Math.pow(1 - t, 4.2); // matches --ease

function useTweenedValues(targets, duration = 700) {
  // on change: from = current, to = targets
  const step = (now) => {
    const k = settle(Math.min(1, (now - t0) / duration));
    for (let i = 0; i < n; i++) next[i] = from[i] + (to[i] - from[i]) * k;
    setValues(next);
    if (k < 1) raf = requestAnimationFrame(step);
  };
  // prefers-reduced-motion? snap: setValues(targets)
}`}</code>
      </pre>
      <p>
        The y-axis maximum is part of the same tweened array, so the scale glides instead of
        jumping when you flip from Conservative to Aggressive. Reduced motion snaps everything to
        final state — the chart still works, it just doesn&rsquo;t perform.
      </p>

      <h2>Signature technique #2 — the re-weighting donut</h2>
      <p>
        The allocation donut is six <code>&lt;circle&gt;</code> strokes sharing one radius. Each
        segment is a dash pattern: length <code>weight × circumference</code>, offset by the
        cumulative weight before it. Because the weights come from the same{' '}
        <code>useTweenedValues</code> hook, switching risk levels morphs every arc — and the drill
        rows&rsquo; percentages count along with them.
      </p>
      <pre>
        <code>{`const C = 2 * Math.PI * R;
let acc = 0;
const segs = weights.map((w) => {
  const seg = { len: w * C - GAP, offset: -(acc * C + GAP / 2) };
  acc += w;
  return seg;
});
// <circle strokeDasharray={\`\${len} \${C}\`} strokeDashoffset={offset} />`}</code>
      </pre>
      <p>
        Both the explorer and the donut read from one <code>PlanContext</code>, so changing risk
        in the portfolio section also re-fans the projection at the top of the page. The site
        behaves like one instrument, not a page of widgets.
      </p>

      <h2>Details that matter</h2>
      <ul>
        <li>
          <strong>Real form controls.</strong> The contribution slider is an actual{' '}
          <code>input[type=range]</code>; the risk selector is a <code>fieldset</code> of real
          radios styled as a segmented control — arrow keys, focus rings and screen readers work
          for free.
        </li>
        <li>
          <strong>Honesty as microcopy.</strong> The dashed &ldquo;what you put in&rdquo; line
          sits inside the fan; the disclaimer lives next to the chart, not in the footer:
          &ldquo;markets don&rsquo;t owe anyone the median.&rdquo;
        </li>
        <li>
          <strong>Tabular numerals everywhere.</strong> <code>.num</code> sets JetBrains Mono +{' '}
          <code>font-variant-numeric: tabular-nums</code>, so rolling readouts never jitter
          horizontally.
        </li>
        <li>
          <strong>The visible grid is real.</strong> A fixed 12-column layer of hairlines sits
          behind the content at the same max-width as the layout — the sections demonstrably
          align to it. Crosshair <code>+</code> marks pin the section rules to the grid.
        </li>
        <li>
          <strong>Progressive enhancement.</strong> A synchronous script adds <code>.js</code> to{' '}
          <code>&lt;html&gt;</code>; reveals and the hero intro only exist under that class, so
          content is never hidden without JavaScript. SMIL particles in the pots diagram render
          only when motion is allowed.
        </li>
      </ul>

      <h2>Ship it on GitHub Pages</h2>
      <p>The whole deploy is four commands once the export is configured:</p>
      <pre>
        <code>{`npm run build                 # next build → out/ (static)
rm -rf docs && cp -r out docs # Pages serves /docs on main
touch docs/.nojekyll          # keep _next/ out of Jekyll's mouth
gh api --method POST /repos/bswxyz/meridian-advisor/pages \\
  -f 'source[branch]=main' -f 'source[path]=/docs'`}</code>
      </pre>
      <p>
        With <code>trailingSlash: true</code>, this page exports as{' '}
        <code>/guide/index.html</code>, so the URL works without any server-side routing. Local
        dev is just <code>npm run dev</code> — note the <code>basePath</code> means the site
        serves at <code>localhost:3000/meridian-advisor</code>.
      </p>

      <p style={{ marginTop: '3rem' }}>
        <Link href="/" className="num" style={{ color: 'var(--chartreuse)' }}>
          ← Back to Meridian
        </Link>
      </p>
    </div>
  );
}
