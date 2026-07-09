'use client';

import { useEffect, useRef, useState } from 'react';

/** True when the visitor prefers reduced motion. SSR-safe (false on server). */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduced;
}

/** IntersectionObserver — returns [ref, inView]. Fires once by default. */
export function useInView<T extends Element>(
  options: IntersectionObserverInit = { threshold: 0.25 },
  once = true,
): [React.RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        if (once) io.disconnect();
      } else if (!once) {
        setInView(false);
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [once]);
  return [ref, inView];
}

/** Meridian's signature settle, as a JS easing (matches --ease in CSS). */
export const settle = (t: number) => 1 - Math.pow(1 - t, 4.2);

/**
 * Tween an array of numbers toward `targets` with requestAnimationFrame.
 * Reduced motion (or duration 0) snaps instantly. The first render returns
 * `targets` untouched, so server and client markup always match.
 */
export function useTweenedValues(targets: number[], duration = 700): number[] {
  const [values, setValues] = useState(targets);
  const stateRef = useRef({ current: targets, raf: 0, done: false, mounted: false });
  const reduced = useReducedMotion();

  useEffect(() => {
    const st = stateRef.current;
    if (!st.mounted) {
      // first client pass — adopt targets without animating
      st.mounted = true;
      st.current = targets;
      setValues(targets);
      return;
    }
    if (reduced || duration <= 0 || document.hidden) {
      st.current = targets;
      setValues(targets);
      return;
    }
    const from = st.current.slice();
    const to = targets.slice();
    const n = Math.max(from.length, to.length);
    const t0 = performance.now();
    st.done = false;
    cancelAnimationFrame(st.raf);
    const step = (now: number) => {
      const k = settle(Math.min(1, (now - t0) / duration));
      const next = new Array(n);
      for (let i = 0; i < n; i++) {
        const a = from[i] ?? to[i] ?? 0;
        const b = to[i] ?? 0;
        next[i] = a + (b - a) * k;
      }
      st.current = next;
      setValues(next);
      if (k < 1) st.raf = requestAnimationFrame(step);
      else st.done = true;
    };
    st.raf = requestAnimationFrame(step);
    // belt-and-braces: if rAF is throttled (hidden/battery-saver tab), snap to target
    const snap = window.setTimeout(() => {
      if (!st.done) {
        cancelAnimationFrame(st.raf);
        st.current = to;
        st.done = true;
        setValues(to);
      }
    }, duration + 120);
    return () => {
      cancelAnimationFrame(st.raf);
      window.clearTimeout(snap);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(targets), reduced, duration]);

  return values;
}

/**
 * Count-up used by the trust band: renders the final value on the server
 * (SEO / no-JS), then counts 0 → value once the element scrolls into view.
 */
export function useCountUp(target: number, run: boolean, duration = 1400): number {
  const [value, setValue] = useState(target);
  const reduced = useReducedMotion();
  const started = useRef(false);
  useEffect(() => {
    if (!run || started.current) return;
    started.current = true;
    if (reduced) {
      setValue(target);
      return;
    }
    let raf = 0;
    let finished = false;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = settle(Math.min(1, (now - t0) / duration));
      setValue(target * k);
      if (k < 1) raf = requestAnimationFrame(step);
      else finished = true;
    };
    raf = requestAnimationFrame(step);
    const snap = window.setTimeout(() => {
      if (!finished) {
        cancelAnimationFrame(raf);
        setValue(target);
      }
    }, duration + 120);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(snap);
    };
  }, [run, target, duration, reduced]);
  return value;
}

/** True after hydration — for chart affordances that only exist client-side. */
export function useClientOnly(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
