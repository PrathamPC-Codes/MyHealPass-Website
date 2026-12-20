'use client';

import {useEffect, useRef} from 'react';
import {DURATION, GSAP_EASE} from '@/lib/motion';

export type HeadlineVariant = {lang: string; text: string};

/**
 * The headline, cycling quietly between English, हिंदी and मराठी.
 *
 * Four things this has to get right:
 *
 * 1. **It must not delay reading.** The visitor's own language is rendered as
 *    real text on the server, so the headline is on screen before any script
 *    runs. The cycling is added to an already finished page.
 * 2. **It must never be read aloud as it changes.** The cycling text is
 *    aria-hidden; assistive technology gets the sr-only copy beside it, which
 *    holds the visitor's own language and never changes. Without this, a
 *    screen reader announces a new headline every few seconds.
 * 3. **It must never split Devanagari into characters.** SplitText runs with
 *    type 'words' only. Splitting Hindi or Marathi per character tears
 *    conjuncts apart and detaches vowel signs, turning words into nonsense.
 * 4. **It must not cost the page its budget.** GSAP is imported inside the
 *    effect so it lands in an async chunk rather than the first payload.
 * 5. **It must not move the page.** The three headlines wrap to different
 *    numbers of lines — up to 58 px apart — so swapping one for another used
 *    to shove the paragraph and the buttons down the screen every few seconds,
 *    under the eyes of someone reading them. The other two headlines are
 *    therefore rendered into the same grid cell with `visibility: hidden`,
 *    which takes up space without being seen or read, so the cell is always as
 *    tall as the tallest of the three and nothing below it ever moves. The
 *    cost is a line of blank space under the shorter headlines at some widths,
 *    which is the better half of that trade.
 *
 * The swap is done through a ref and the component holds no React state on
 * purpose: a re-render would reset the element's text back to the
 * server-rendered language mid-cycle.
 */
export function CyclingHeadline({
  variants,
  className,
  intervalMs = 3800
}: {
  variants: HeadlineVariant[];
  className?: string;
  intervalMs?: number;
}) {
  const host = useRef<HTMLSpanElement>(null);
  /** Index 0 is the visitor's own language, which is what the server rendered. */
  const shown = useRef(0);

  useEffect(() => {
    if (variants.length < 2) return;
    // Reduced motion: the headline simply stays in the visitor's language.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const element = host.current;
    if (!element) return;

    let cancelled = false;
    let timer = 0;
    let cleanup: (() => void) | undefined;

    (async () => {
      const [{gsap}, {SplitText}] = await Promise.all([
        import('@/lib/gsap'),
        import('gsap/SplitText')
      ]);
      if (cancelled) return;

      gsap.registerPlugin(SplitText);

      let split: InstanceType<typeof SplitText> | undefined;
      const clearSplit = () => {
        split?.revert();
        split = undefined;
      };

      const queue = () => {
        timer = window.setTimeout(run, intervalMs);
      };

      const run = () => {
        if (cancelled) return;
        // Nothing to look at on a hidden tab; wait rather than burn frames.
        if (document.hidden) {
          queue();
          return;
        }

        const next = (shown.current + 1) % variants.length;

        split = SplitText.create(element, {type: 'words'});
        gsap.to(split.words, {
          opacity: 0,
          y: -6,
          duration: DURATION.fast,
          stagger: 0.015,
          ease: GSAP_EASE.inOut,
          onComplete: () => {
            clearSplit();
            if (cancelled) return;

            shown.current = next;
            element.lang = variants[next].lang;
            element.textContent = variants[next].text;

            split = SplitText.create(element, {type: 'words'});
            gsap.from(split.words, {
              opacity: 0,
              y: 8,
              duration: DURATION.base,
              stagger: 0.025,
              ease: GSAP_EASE.out,
              onComplete: clearSplit
            });
          }
        });

        queue();
      };

      queue();

      cleanup = () => {
        window.clearTimeout(timer);
        clearSplit();
      };
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cleanup?.();
    };
  }, [variants, intervalMs]);

  return (
    <>
      <span className="sr-only">{variants[0]?.text}</span>
      {/*
        One grid cell, every variant in it. The visible one is the host the
        effect animates; the rest are hidden but still measured, which is what
        holds the height steady.
      */}
      <span className="grid" aria-hidden="true">
        <span
          ref={host}
          // The one variant that is actually animated and swapped. Named so
          // the Devanagari split test can find it among its hidden siblings.
          data-headline=""
          lang={variants[0]?.lang}
          className={`col-start-1 row-start-1 ${className ?? ''}`}
        >
          {variants[0]?.text}
        </span>
        {variants.slice(1).map((variant) => (
          <span
            key={variant.lang}
            lang={variant.lang}
            className={`invisible col-start-1 row-start-1 ${className ?? ''}`}
          >
            {variant.text}
          </span>
        ))}
      </span>
    </>
  );
}
