'use client';

import {useEffect, useRef, useState} from 'react';
import {DURATION, GSAP_EASE} from '@/lib/motion';
import {Thread} from './Thread';

export type JourneyStage = {
  key: string;
  phase: 1 | 2;
  phaseLabel: string;
  title: string;
  body: string;
};

/**
 * The patient journey, with the thread running through it.
 *
 * As the page scrolls, a marker travels down the rail and the stage it reaches
 * comes forward; the ones behind and ahead sit back. Phase 1 stages are joined
 * by a solid thread, Phase 2 by a dashed one, so the drawing says which parts
 * of the journey exist without a word being read.
 *
 * What it deliberately does not do: take over scrolling. There is no pinning
 * that freezes the page and no wheel handler. The marker is driven by where
 * the reader already is, so scrolling stays exactly as fast as they make it.
 *
 * Fallbacks, both of which are the same thing — the plain list:
 *  - reduced motion: no marker, every stage at full contrast, thread static;
 *  - no JavaScript or a narrow screen: the list is server-rendered and the
 *    rail is hidden below the small breakpoint.
 *
 * GSAP is imported inside the effect so it stays out of the first payload.
 */
export function Journey({stages}: {stages: JourneyStage[]}) {
  const listRef = useRef<HTMLOListElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  // -1 means "no stage is singled out": the state the server renders, and the
  // state reduced motion stays in, where every stage reads equally.
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // The rail only exists from the small breakpoint up; below it the list is
    // the whole design and there is nothing for a marker to travel along.
    if (!window.matchMedia('(min-width: 640px)').matches) return;

    let context: {revert: () => void} | undefined;
    let cancelled = false;

    (async () => {
      const {gsap, refreshAfterFonts} = await import('@/lib/gsap');
      if (cancelled) return;
      refreshAfterFonts();

      context = gsap.context(() => {
        const items = Array.from(
          list.querySelectorAll<HTMLLIElement>('[data-journey-stage]')
        );
        const marker = markerRef.current;

        const moveTo = (index: number) => {
          setActive(index);
          const badge = items[index]?.querySelector<HTMLElement>('[data-journey-badge]');
          if (!marker || !badge) return;

          // Measured against the list's own box rather than with offsetTop:
          // the badge is absolutely positioned inside its list item, so its
          // offsetParent is that item and offsetTop is always 0.
          const listTop = list.getBoundingClientRect().top;
          const badgeBox = badge.getBoundingClientRect();

          gsap.to(marker, {
            top: badgeBox.top - listTop + badgeBox.height / 2,
            duration: DURATION.base,
            ease: GSAP_EASE.out,
            overwrite: true
          });
        };

        items.forEach((item, index) => {
          ScrollTriggerFor(gsap, item, () => moveTo(index));
        });
      }, list);
    })();

    return () => {
      cancelled = true;
      context?.revert();
    };
  }, []);

  return (
    <ol ref={listRef} className="relative space-y-12">
      {/*
        The marker: the head of the thread, drawn as a ring that comes to rest
        around the stage you have reached.

        A ring rather than a dot because the stage badges are opaque and are
        painted after this element — a dot would simply disappear behind one.
        The ring is wider than a badge, so what shows is a halo around it,
        which is also the clearer signal: it marks a stage without covering
        the number inside it.

        Decorative. Which stage you are on is obvious from the text, so a
        screen reader is told nothing about it.
      */}
      <span
        ref={markerRef}
        aria-hidden="true"
        data-journey-marker
        className={
          'pointer-events-none absolute left-[0.94rem] hidden h-11 w-11 -translate-x-1/2 ' +
          '-translate-y-1/2 rounded-pill border-2 border-primary transition-opacity ' +
          'duration-300 sm:block ' +
          (active < 0 ? 'opacity-0' : 'opacity-100')
        }
        style={{top: 0}}
      />

      {stages.map((stage, index) => {
        const current = active === index;
        const dimmed = active >= 0 && !current;

        return (
          <li
            key={stage.key}
            data-journey-stage
            className={
              'relative transition-opacity duration-300 sm:pl-16 ' +
              (dimmed ? 'opacity-55' : 'opacity-100')
            }
          >
            {index < stages.length - 1 && (
              <Thread
                viewBox="0 0 2 100"
                preserveAspectRatio="none"
                d="M1 0 L1 100"
                variant={stage.phase === 1 ? 'solid' : 'dashed'}
                draw="scroll"
                tone={stage.phase === 1 ? 'text-primary' : 'text-border-strong'}
                className="absolute left-[0.94rem] top-9 hidden h-[calc(100%+1.5rem)] w-[2px] sm:block"
              />
            )}

            <span
              aria-hidden="true"
              data-journey-badge
              className={
                'absolute left-0 top-0 hidden h-8 w-8 place-items-center rounded-pill font-display text-sm font-semibold transition-colors duration-300 sm:grid ' +
                (stage.phase === 1
                  ? current
                    ? 'border border-primary bg-primary text-on-primary'
                    : 'border border-primary bg-bg text-primary'
                  : 'border border-dashed border-border-strong bg-bg text-fg-muted')
              }
            >
              {index + 1}
            </span>

            <p
              className={
                'text-xs font-semibold uppercase tracking-wider ' +
                (stage.phase === 1 ? 'text-accent' : 'text-fg-muted')
              }
            >
              {stage.phaseLabel}
            </p>

            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
              {stage.title}
            </h2>
            <p className="mt-3 max-w-prose text-lg leading-relaxed text-fg-muted">
              {stage.body}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * One trigger per stage, firing whichever way the reader is scrolling.
 *
 * Kept out of the component body only to stop the effect growing another level
 * of nesting; gsap.context() still owns and reverts it.
 */
function ScrollTriggerFor(
  gsap: typeof import('gsap').gsap,
  element: HTMLElement,
  onActive: () => void
) {
  gsap.timeline({
    scrollTrigger: {
      trigger: element,
      // The band across the middle of the screen where a reader is actually
      // looking. A stage becomes current when it crosses into it.
      start: 'top 62%',
      end: 'bottom 38%',
      onEnter: onActive,
      onEnterBack: onActive
    }
  });
}
