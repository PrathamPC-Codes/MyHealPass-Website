'use client';

/**
 * GSAP core plus ScrollTrigger, registered once.
 *
 * Only the two pieces used almost everywhere live here. DrawSVG, SplitText and
 * MotionPath are imported by the single component that needs each, so they are
 * code-split into that component's chunk instead of loading on every page —
 * the whole plugin set is 58 KB gzipped, which the performance budget cannot
 * afford site-wide.
 */

import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let refreshQueued = false;

/**
 * ScrollTrigger measures positions when it is created. Mukta and the display
 * face load asynchronously, and when they swap in, every heading changes
 * height — so every trigger measured before that is wrong by a few pixels per
 * heading, which compounds down a long page. Re-measuring once the fonts have
 * settled fixes it.
 */
export function refreshAfterFonts() {
  if (refreshQueued) return;
  refreshQueued = true;

  const refresh = () => ScrollTrigger.refresh();

  if (typeof document !== 'undefined' && 'fonts' in document) {
    document.fonts.ready.then(refresh).catch(refresh);
  } else {
    // No Font Loading API: wait for load, by which point fonts have applied.
    window.addEventListener('load', refresh, {once: true});
  }
}

export {gsap, ScrollTrigger};
