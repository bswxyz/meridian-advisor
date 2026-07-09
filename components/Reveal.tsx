'use client';

import React from 'react';
import { useInView } from '@/lib/hooks';

/**
 * Scroll-in reveal. Server-renders its children (they arrive in the HTML),
 * then the IntersectionObserver hook adds `.in` when the block enters the
 * viewport. Without JS nothing is ever hidden: the initial state is only
 * applied under `html.js`, and prefers-reduced-motion disables it entirely.
 */
export default function Reveal({
  children,
  as: Tag = 'div',
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  as?: keyof JSX.IntrinsicElements;
  delay?: number;
  className?: string;
}) {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
  const El = Tag as any;
  return (
    <El
      ref={ref}
      className={`reveal ${inView ? 'in' : ''} ${className}`.trim()}
      style={delay ? ({ '--reveal-delay': `${delay}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </El>
  );
}
