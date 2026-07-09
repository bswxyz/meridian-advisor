import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import './globals.css';

const display = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-display',
  display: 'swap',
});
const body = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Meridian — a steady paycheck, invented from an unsteady one',
  description:
    'Meridian is a robo-advisor for freelancers and gig workers: it smooths irregular income into a monthly salary, sets tax aside before you can spend it, and invests the overflow. A Parable design-showcase concept.',
  openGraph: {
    title: 'Meridian — automated investing for the self-employed',
    description:
      'Income smoothing, an automatic tax pot, and a rebalanced ETF portfolio — no payroll department required.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#0c1b2a',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body>
        {/* progressive-enhancement gate: reveals/intro only exist under html.js */}
        <script
          dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add('js')` }}
        />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {/* the visible Swiss grid — fixed, behind everything */}
        <div className="grid-bg" aria-hidden="true">
          <div className="grid-cols">
            {Array.from({ length: 12 }).map((_, i) => (
              <span key={i} />
            ))}
          </div>
        </div>
        {children}
      </body>
    </html>
  );
}
