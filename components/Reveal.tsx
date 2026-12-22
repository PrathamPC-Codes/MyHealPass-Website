'use client';

import {useEffect} from 'react';
import {usePathname} from '@/i18n/navigation';
import {DURATION, GSAP_EASE, REVEAL, prefersReducedMotion} from '@/lib/motion';

/**
 * Section reveals, wired up once for the whole site.
 *
 * Server components opt in with a plain attribute — no wrapper component, no
 * extra client boundary, no JavaScript added per section:
 *
 *   data-reveal        the element itself fades up
 *   data-reveal-group  its direct children fade up one after another
 *
 * Decorative direct children (aria-hidden, such as the thread drawn beside a
 * list) are left out of a group: they belong to the thing they decorate and
 * have their own animation.
 *
 * Two rules this component keeps, both of which are checked in the W9 test
 * rather than assumed:
 *
 * 1. **Nothing the visitor can already see is ever hidden.** Every candidate is
 *    measured when GSAP finishes loading, and anything whose top edge is at or
 *    above the bottom of the window is left exactly as the server sent it. That
 *    is what "no animation delays reading" means in practice: a reader who
 *    arrives, or who scrolls fast while the chunk is still downloading, never
 *    watches text fade in — only content that was below the fold moves.
 *
 *    The same rule decides the two settings below it. A reveal starts the
 *    instant an element's top edge crosses into the window, not a little way
 *    up the screen, because anything later leaves a strip at the foot of the
 *    window where words are on screen and still blank — and a reader who stops
 *    scrolling there is left looking at it. And the members of a group all go
 *    together rather than one after another, because a stagger is the same
 *    fault in miniature: it holds the later ones blank while they are already
 *    being looked at. Both cost the reveal a little of its charm, and both buy
 *    the rule back.
 * 2. **With reduced motion nothing runs at all**, and because the page is
 *    rendered fully visible, that costs the reader nothing.
 */
export function RevealRoot() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;

    let cancelled = false;
    let context: {kill: () => void} | undefined;

    const wire = async () => {
      const {gsap, refreshAfterFonts} = await import('@/lib/gsap');
      if (cancelled) return;
      refreshAfterFonts();

      context = gsap.context(() => {
        for (const batch of collect()) {
          // The measured guarantee. getBoundingClientRect is read before any
          // tween is created, so an element on screen is never touched.
          if (batch.items[0]!.getBoundingClientRect().top < window.innerHeight) {
            continue;
          }

          gsap.fromTo(
            batch.items,
            {opacity: 0, y: REVEAL.distance},
            {
              opacity: 1,
              y: 0,
              duration: DURATION.slow,
              ease: GSAP_EASE.out,
              // Hands the element back exactly as it was authored once the
              // reveal is over, so nothing is left carrying a transform.
              clearProps: 'opacity,transform',
              scrollTrigger: {trigger: batch.trigger, start: 'top bottom', once: true}
            }
          );
        }
      });
    };

    // Deferred to an idle moment: the reveal is the least urgent thing on the
    // page, and loading GSAP during the first paint would slow down the thing
    // it is decorating.
    const idle = window.requestIdleCallback;
    if (typeof idle === 'function') {
      const id = idle(() => void wire(), {timeout: 1500});
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
        context?.kill();
      };
    }

    const id = window.setTimeout(() => void wire(), 300);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
      // kill() rather than revert(): the reveals that have already run should
      // stay run. Reverting would fade the page back out on a navigation.
      context?.kill();
    };
  }, [pathname]);

  return null;
}

type Batch = {trigger: Element; items: Element[]};

/**
 * Finds everything still waiting to be wired up, marking each element as it
 * goes so a later pass (after a navigation) never claims the same one twice.
 */
function collect(): Batch[] {
  const batches: Batch[] = [];

  for (const element of document.querySelectorAll('[data-reveal]:not([data-reveal-ready])')) {
    element.setAttribute('data-reveal-ready', '');
    batches.push({trigger: element, items: [element]});
  }

  for (const element of document.querySelectorAll(
    '[data-reveal-group]:not([data-reveal-ready])'
  )) {
    element.setAttribute('data-reveal-ready', '');
    const items = Array.from(element.children).filter(
      (child) => child.getAttribute('aria-hidden') !== 'true'
    );
    if (items.length > 0) batches.push({trigger: element, items});
  }

  return batches;
}
