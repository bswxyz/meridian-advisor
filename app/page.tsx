import Link from 'next/link';
import { PlanProvider } from '@/components/PlanContext';
import ProjectionExplorer from '@/components/ProjectionExplorer';
import AllocationDonut from '@/components/AllocationDonut';
import PotsFlow from '@/components/PotsFlow';
import TrustBand from '@/components/TrustBand';
import Reveal from '@/components/Reveal';

function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="none" stroke="var(--chartreuse)" strokeWidth="1.6" />
      <line x1="12" y1="1" x2="12" y2="23" stroke="var(--chartreuse)" strokeWidth="1.6" />
    </svg>
  );
}

function SectionHead({
  index,
  title,
  sub,
}: {
  index: string;
  title: string;
  sub?: string;
}) {
  return (
    <Reveal className="section-head">
      <span className="section-index num">{index}</span>
      <div className="section-title-wrap">
        <h2 className="section-title">{title}</h2>
        {sub && <p className="section-sub">{sub}</p>}
      </div>
    </Reveal>
  );
}

export default function Home() {
  return (
    <>
      <header className="nav">
        <div className="container nav-inner">
          <a href="#top" className="wordmark">
            <Mark />
            MERIDIAN
          </a>
          <nav className="nav-links" aria-label="Primary">
            <a href="#how">How it works</a>
            <a href="#smoothing">Smoothing</a>
            <a href="#portfolio">Portfolio</a>
            <a href="#pricing">Pricing</a>
            <a href="#start" className="btn btn-solid">
              Start free
            </a>
          </nav>
        </div>
      </header>

      <main id="main">
        <PlanProvider>
          {/* ---------- hero ---------- */}
          <section className="hero container" id="top">
            <div className="hero-grid">
              <div className="hero-copy">
                <p className="eyebrow">Automated investing for the self-employed</p>
                <h1>
                  <span className="hl-line">
                    <span className="hl-inner">A steady paycheck,</span>
                  </span>
                  <span className="hl-line">
                    <span className="hl-inner">invented from</span>
                  </span>
                  <span className="hl-line">
                    <span className="hl-inner">
                      <em>an unsteady one.</em>
                    </span>
                  </span>
                </h1>
                <div className="hero-fade">
                  <p className="hero-sub">
                    Meridian smooths irregular income into a monthly salary, sets tax aside before
                    you can spend it, and invests what&rsquo;s left in a portfolio it rebalances
                    for you. No payroll department required.
                  </p>
                  <div className="hero-cta">
                    <a className="btn btn-solid" href="#start">
                      Start free
                    </a>
                    <a className="btn" href="#how">
                      See how it works
                    </a>
                  </div>
                  <div className="hero-meta num" aria-label="Product facts">
                    <span>Tax set aside automatically</span>
                    <span>Rebalanced daily</span>
                    <span>Fees from 0.25%/yr</span>
                  </div>
                </div>
              </div>
              <aside className="hero-card panel hero-fade" aria-label="Example month, illustrative">
                <p className="kicker">This month · illustrative</p>
                <dl className="ledger num">
                  <div className="ledger-row">
                    <dt>Income received</dt>
                    <dd>$6,240</dd>
                  </div>
                  <div className="ledger-row">
                    <dt>Salary paid out</dt>
                    <dd className="c">$3,400</dd>
                  </div>
                  <div className="ledger-row">
                    <dt>To tax pot</dt>
                    <dd>$1,560</dd>
                  </div>
                  <div className="ledger-row">
                    <dt>Invested</dt>
                    <dd>$1,280</dd>
                  </div>
                </dl>
                <p className="ledger-foot">Every dollar routed the moment it lands.</p>
              </aside>
            </div>
          </section>

          {/* ---------- projection explorer ---------- */}
          <section className="container" aria-labelledby="explore-label" style={{ position: 'relative', zIndex: 1 }}>
            <h2 id="explore-label" className="visually-hidden" style={{ position: 'absolute', left: '-9999px' }}>
              Projection explorer
            </h2>
            <Reveal>
              <ProjectionExplorer />
            </Reveal>
          </section>

          {/* ---------- how it works ---------- */}
          <section className="section container" id="how">
            <SectionHead
              index="01 / 05"
              title="Three moves, on repeat."
              sub="You already earn enough. It just arrives in the wrong order. Meridian re-orders it."
            />
            <div className="steps">
              <Reveal className="step">
                <span className="step-num">01</span>
                <h3>Connect your income</h3>
                <p>
                  Invoices, platform payouts, one-off deposits. Meridian reads the rhythm of your
                  income — the feast months and the famine months — and learns your baseline.
                </p>
              </Reveal>
              <Reveal className="step" delay={90}>
                <span className="step-num">02</span>
                <h3>Set your salary</h3>
                <p>
                  Pick the monthly amount you want to live on. Good months overfill the buffer;
                  lean months draw it down. Tax is skimmed first, automatically, every time.
                </p>
              </Reveal>
              <Reveal className="step" delay={180}>
                <span className="step-num">03</span>
                <h3>Invest the overflow</h3>
                <p>
                  Anything above your buffer target flows into a low-fee ETF portfolio matched to
                  your risk level — rebalanced automatically, never on a hunch.
                </p>
              </Reveal>
            </div>
          </section>

          {/* ---------- smoothing engine ---------- */}
          <section className="section container" id="smoothing">
            <SectionHead
              index="02 / 05"
              title="The smoothing engine."
              sub="Twelve chaotic months go in. A salary, a tax pot and a cash buffer come out. That line in the middle is the meridian."
            />
            <Reveal>
              <PotsFlow />
            </Reveal>
            <div className="pots-notes">
              <Reveal className="pots-note">
                <h3>Tax first</h3>
                <p>
                  A quarter of every dollar lands in the tax pot the moment it arrives — so
                  quarterly estimates are a transfer, not a scramble.
                </p>
              </Reveal>
              <Reveal className="pots-note" delay={90}>
                <h3>Salary second</h3>
                <p>
                  Your salary leaves the buffer on the 1st, every month, in the same amount — the
                  boring, load-bearing kind of predictability.
                </p>
              </Reveal>
              <Reveal className="pots-note" delay={180}>
                <h3>Overflow invested</h3>
                <p>
                  Past three months of runway, cash stops idling. The surplus moves into your
                  portfolio the same week it clears.
                </p>
              </Reveal>
            </div>
          </section>

          {/* ---------- allocation ---------- */}
          <section className="section container" id="portfolio">
            <SectionHead
              index="03 / 05"
              title="Where the overflow goes."
              sub="Six plain ETFs, weighted to your risk level. Change the level — the portfolio, the projection up top, and the fee all update together."
            />
            <Reveal>
              <AllocationDonut />
            </Reveal>
          </section>

          {/* ---------- trust band ---------- */}
          <section className="trust" aria-label="Track record">
            <div className="container trust-inner">
              <TrustBand />
              <p className="trust-note">
                <strong>Honesty note:</strong> Meridian is a design concept — these figures
                describe the demo model, not a live brokerage. Nothing on this page is financial
                advice.
              </p>
            </div>
          </section>

          {/* ---------- pricing ---------- */}
          <section className="section container" id="pricing">
            <SectionHead
              index="04 / 05"
              title="Priced like an index fund, not a hedge fund."
              sub="One management fee. No trade commissions, no transfer fees, no minimums with an asterisk."
            />
            <div className="tiers">
              <Reveal className="tier panel">
                <p className="tier-name">Meridian Core</p>
                <p className="tier-price num">
                  0.25%<small> / yr on invested assets</small>
                </p>
                <p className="tier-for">For freelancers getting their footing.</p>
                <ul>
                  <li>Income smoothing &amp; salary autopay</li>
                  <li>Automatic tax pot (federal + state estimates)</li>
                  <li>Automated ETF portfolio, rebalanced daily</li>
                  <li>First $10,000 managed free</li>
                </ul>
                <a className="btn" href="#start">
                  Start with Core
                </a>
              </Reveal>
              <Reveal className="tier panel tier-hot" delay={110}>
                <p className="tier-name">Meridian Total</p>
                <p className="tier-price num">
                  $12<small> / mo + 0.25% / yr</small>
                </p>
                <p className="tier-for">For full-time independents with real volume.</p>
                <ul>
                  <li>Everything in Core</li>
                  <li>Quarterly tax filings, exported and pre-filled</li>
                  <li>Solo-401(k) with employer-side contributions</li>
                  <li>A human review of your plan, once a year</li>
                </ul>
                <a className="btn btn-solid" href="#start">
                  Go Total
                </a>
              </Reveal>
            </div>
          </section>

          {/* ---------- CTA ---------- */}
          <section className="cta container" id="start">
            <Reveal>
              <h2>
                Your income is already enough. It&rsquo;s just arriving{' '}
                <em>in the wrong order.</em>
              </h2>
              <p>
                Set a salary, pick a risk level, and let the meridian sort the rest. Five minutes
                to set up; a payroll department&rsquo;s worth of calm.
              </p>
              <a className="btn btn-solid" href="#top">
                Start free — no minimums
              </a>
            </Reveal>
          </section>
        </PlanProvider>
      </main>

      {/* ---------- footer ---------- */}
      <footer>
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <a href="#top" className="wordmark">
                <Mark size={20} />
                MERIDIAN
              </a>
              <p>
                Meridian is a design concept by Parable. It is not a broker-dealer, not an adviser,
                and not holding anyone&rsquo;s money. Every number on this page is illustrative.
              </p>
            </div>
            <div className="footer-col">
              <h3>Product</h3>
              <a href="#how">How it works</a>
              <a href="#smoothing">The smoothing engine</a>
              <a href="#portfolio">Portfolio</a>
              <a href="#pricing">Pricing</a>
            </div>
            <div className="footer-col">
              <h3>Meta</h3>
              <Link href="/guide/">How this was built</Link>
              <a href="https://github.com/bswxyz/meridian-advisor" rel="noopener">
                Source on GitHub
              </a>
            </div>
          </div>
          <div className="footer-credit num">
            <span>© 2026 MERIDIAN — A PARABLE CONCEPT</span>
            <span>
              Designed &amp; built by Parable · <Link href="/guide/">How this was built →</Link>
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
