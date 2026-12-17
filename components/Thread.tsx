'use client';

import {useEffect, useId, useRef} from 'react';
import {DURATION, GSAP_EASE, THREAD} from '@/lib/motion';

type ThreadProps = {
  d: string;
  viewBox: string;
  /**
   * solid — a line that is already true (Phase 1, a finished step).
   * dashed — a line still being drawn (Phase 2 and 3, anything "coming").
   */
  variant?: 'solid' | 'dashed';
  /** scroll — draws as the visitor scrolls past. mount — draws once. false — static. */
  draw?: 'scroll' | 'mount' | false;
  className?: string;
  tone?: string;
  preserveAspectRatio?: string;
};

/**
 * The thread: one violet stroke standing for the patient's journey.
 *
 * The SVG is rendered on the server, fully drawn, so the line is part of the
 * page whether or not any JavaScript arrives.
 *
 * GSAP is imported **inside the effect**, not at the top of the file. That
 * keeps it out of the page's first payload and in an async chunk fetched after
 * the page is on screen — GSAP with its plugins is 45 KB gzipped, and the
 * performance budget cannot spend that before the text has rendered. The cost
 * is that `useGSAP` cannot be used (it needs gsap at module scope), so clean-up
 * goes through gsap.context(), which is the same mechanism that hook wraps.
 *
 * Two drawing mechanisms, because they cannot share one:
 *
 * - A solid thread is drawn with DrawSVG, which animates stroke-dasharray and
 *   stroke-dashoffset so the line grows along its own path — correct even when
 *   the path curves back on itself.
 * - A dashed thread cannot use DrawSVG, because the dash pattern *is*
 *   stroke-dasharray and the plugin would overwrite it. It is revealed by a
 *   mask that grows down the box instead.
 *
 * Always decorative: the meaning is in the text beside it, never in the line.
 */
export function Thread({
  d,
  viewBox,
  variant = 'solid',
  draw = 'scroll',
  className,
  tone = 'text-primary',
  preserveAspectRatio
}: ThreadProps) {
  const root = useRef<SVGSVGElement>(null);
  const maskId = useId().replace(/:/g, '');

  /**
   * The mask region has to be given in user space, explicitly.
   *
   * A mask defaults to objectBoundingBox units, and the thread's path is a
   * vertical line — whose bounding box is zero pixels wide. The mask region
   * then collapses to nothing and hides the entire path, so a dashed thread
   * renders as blank space. Reading the numbers off the viewBox and pinning
   * the mask to user space is what makes it appear at all.
   */
  const [vbX, vbY, vbWidth, vbHeight] = viewBox
    .split(/[\s,]+/)
    .map(Number)
    .map((value) => (Number.isFinite(value) ? value : 0));

  useEffect(() => {
    if (draw === false) return;
    // Reduced motion: the thread is simply already there. Nothing moves, and
    // nothing is missing, because the line never carried information.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const element = root.current;
    if (!element) return;

    let context: {revert: () => void} | undefined;
    let cancelled = false;

    (async () => {
      const [{gsap, refreshAfterFonts}, {DrawSVGPlugin}] = await Promise.all([
        import('@/lib/gsap'),
        import('gsap/DrawSVGPlugin')
      ]);
      if (cancelled) return;

      gsap.registerPlugin(DrawSVGPlugin);
      refreshAfterFonts();

      context = gsap.context(() => {
        const path = element.querySelector<SVGPathElement>('[data-thread-path]');
        const wipe = element.querySelector<SVGRectElement>('[data-thread-wipe]');
        if (!path) return;

        const onScroll = draw === 'scroll';
        const scrollTrigger = onScroll
          ? {trigger: element, start: 'top 85%', end: 'bottom 55%', scrub: 0.5}
          : {trigger: element, start: 'top 85%', once: true};

        if (variant === 'dashed' && wipe) {
          gsap.fromTo(
            wipe,
            {attr: {height: 0}},
            {
              attr: {height: vbHeight},
              ease: GSAP_EASE.linear,
              duration: onScroll ? undefined : DURATION.slow,
              scrollTrigger
            }
          );
          return;
        }

        gsap.fromTo(
          path,
          {drawSVG: '0%'},
          {
            drawSVG: '100%',
            ease: GSAP_EASE.linear,
            duration: onScroll ? undefined : DURATION.slow,
            scrollTrigger
          }
        );
      }, element);
    })();

    return () => {
      cancelled = true;
      context?.revert();
    };
  }, [d, variant, draw, vbHeight]);

  const dashed = variant === 'dashed';

  return (
    <svg
      ref={root}
      viewBox={viewBox}
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
      preserveAspectRatio={preserveAspectRatio}
    >
      {dashed && (
        <mask id={maskId} maskUnits="userSpaceOnUse" x={vbX} y={vbY} width={vbWidth} height={vbHeight}>
          {/*
            Starts fully open, so the thread is visible with no JavaScript at
            all; the animation closes it and then draws it back.
          */}
          <rect
            data-thread-wipe
            x={vbX}
            y={vbY}
            width={vbWidth}
            height={vbHeight}
            fill="white"
          />
        </mask>
      )}
      <path
        data-thread-path
        d={d}
        className={tone}
        stroke="currentColor"
        strokeWidth={THREAD.width}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dashed ? THREAD.dash : undefined}
        mask={dashed ? `url(#${maskId})` : undefined}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
