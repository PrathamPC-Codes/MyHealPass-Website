'use client';

import type {ReactNode} from 'react';
import {useEffect, useLayoutEffect, useRef} from 'react';
import {usePathname} from '@/i18n/navigation';
import {DURATION, EASE, prefersReducedMotion} from '@/lib/motion';

/**
 * useLayoutEffect on the client, useEffect while the page is being rendered to
 * static HTML. The fade has to be started before the browser paints the new
 * page — one frame of the page at full opacity, then a fade from nothing, is a
 * visible flicker — and useLayoutEffect is the hook that runs before paint. It
 * also warns when React runs it on a server, which the static export does, so
 * the choice is made once here rather than at every call.
 */
const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * The transition between pages: a short cross-fade, and nothing else.
 *
 * Three deliberate restraints.
 *
 * It does **not** run on the first load. An element at opacity 0 is not a
 * candidate for the Largest Contentful Paint, so fading the page in on arrival
 * would postpone LCP by the length of the fade, which the mobile budget cannot
 * pay. Only a page the visitor navigated to fades, and its predecessor has
 * already been read.
 *
 * It does not move. A whole page sliding is how a site starts to feel like it
 * is steering the visitor; a cross-fade says "this is a different page" and
 * then gets out of the way.
 *
 * It is animated by the browser's own animation API rather than by CSS or by
 * GSAP: no stylesheet rule that could catch the first paint by accident, and
 * no bytes. The duration and the curve are still the shared tokens — the
 * `cubic-bezier()` token can be handed straight to it.
 */
export function PageTransition({children}: {children: ReactNode}) {
  const pathname = usePathname();
  const wrapper = useRef<HTMLDivElement>(null);
  const settled = useRef(false);

  useBeforePaint(() => {
    // The first path this component sees is the page that was loaded, not one
    // that was navigated to, so it is left alone.
    if (!settled.current) {
      settled.current = true;
      return;
    }

    if (prefersReducedMotion()) return;

    wrapper.current?.animate(
      [{opacity: 0}, {opacity: 1}],
      {duration: DURATION.base * 1000, easing: EASE.out}
    );
  }, [pathname]);

  return <div ref={wrapper}>{children}</div>;
}
