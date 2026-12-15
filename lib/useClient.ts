'use client';

import {useCallback, useRef, useSyncExternalStore} from 'react';

/**
 * Hooks for reading things only the browser knows.
 *
 * All three use useSyncExternalStore rather than useState-inside-useEffect.
 * The values here — the visitor's time zone, their device's capabilities, the
 * clock, the active theme — are external systems, which is exactly what this
 * hook is for. Reading them with setState in an effect causes a second render
 * pass on every mount and is what React's set-state-in-effect rule warns about.
 *
 * Each returns a server snapshot so the server-rendered HTML and the first
 * client render agree, and hydration stays quiet.
 */

const noopSubscribe = () => () => {};

/**
 * A browser fact read once, such as "is there WebGL" — it cannot change while
 * the page is open, so there is nothing to subscribe to.
 */
export function useClientOnce<T>(read: () => T, serverValue: T): T {
  const cache = useRef<{value: T} | null>(null);

  const getSnapshot = useCallback(() => {
    // Cached because useSyncExternalStore requires a stable reference between
    // changes; returning a fresh object each call would loop forever.
    if (!cache.current) cache.current = {value: read()};
    return cache.current.value;
    // read() is deliberately not a dependency: it is called exactly once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return useSyncExternalStore(noopSubscribe, getSnapshot, () => serverValue);
}

/**
 * The current time, re-read on an interval. Null on the server, because a
 * build machine's clock is not the visitor's and rendering it would be wrong.
 */
export function useNow(intervalMs = 30_000): Date | null {
  const cache = useRef<{bucket: number; date: Date} | null>(null);

  const subscribe = useCallback(
    (onChange: () => void) => {
      const id = window.setInterval(onChange, intervalMs);
      return () => window.clearInterval(id);
    },
    [intervalMs]
  );

  const getSnapshot = useCallback(() => {
    const bucket = Math.floor(Date.now() / intervalMs);
    if (!cache.current || cache.current.bucket !== bucket) {
      cache.current = {bucket, date: new Date()};
    }
    return cache.current.date;
  }, [intervalMs]);

  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

/**
 * CSS custom properties read off the document, so canvas-drawn colour follows
 * the same tokens as everything drawn by CSS. Re-read when the theme changes,
 * whether that came from the system setting or the site's own toggle.
 */
export function useThemeTokens<T extends Record<string, string>>(fallbacks: T): T {
  const cache = useRef<{key: string; value: T} | null>(null);

  const subscribe = useCallback((onChange: () => void) => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', onChange);

    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    return () => {
      media.removeEventListener('change', onChange);
      observer.disconnect();
    };
  }, []);

  const getSnapshot = useCallback(() => {
    const styles = getComputedStyle(document.documentElement);
    const next = {} as T;
    for (const name of Object.keys(fallbacks) as (keyof T)[]) {
      const read = styles.getPropertyValue(name as string).trim();
      next[name] = (read || fallbacks[name]) as T[keyof T];
    }

    // Only hand back a new object when a value actually changed, or every
    // render would see a different reference and loop.
    const key = Object.values(next).join('|');
    if (!cache.current || cache.current.key !== key) {
      cache.current = {key, value: next};
    }
    return cache.current.value;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return useSyncExternalStore(subscribe, getSnapshot, () => fallbacks);
}
