/**
 * The motion system.
 *
 * Durations and easings are mirrored from brand/tokens.json (and from the
 * --duration-* / --ease-* custom properties in app/globals.css). GSAP cannot
 * read CSS variables as tween values, so the numbers live here too — but this
 * file is the only place they are repeated, and the styleguide renders them
 * from here so a drift between the two is visible.
 */

/** Seconds, because GSAP works in seconds while CSS works in milliseconds. */
export const DURATION = {
  fast: 0.15,
  base: 0.3,
  slow: 0.6
} as const;

/** The two curves, in the form CSS takes. Mirrors the --ease-* tokens. */
export const EASE = {
  out: 'cubic-bezier(0.22, 1, 0.36, 1)',
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)'
} as const;

/**
 * The same two curves again, in the names GSAP understands.
 *
 * GSAP cannot read a cubic-bezier() string without the CustomEase plugin, which
 * is another download. It does not need to: the two CSS tokens above are the
 * published cubic-bezier forms of easeOutQuint and easeInOutCubic, which GSAP
 * calls power4.out and power2.inOut. So the stylesheet and the tweens really do
 * share two curves rather than two that merely look alike.
 *
 * `linear` is the third and last curve, and it is only for animation scrubbed
 * by the scroll — there the visitor's own scrolling is the curve, and easing on
 * top of it would fight them.
 */
export const GSAP_EASE = {
  out: 'power4.out',
  inOut: 'power2.inOut',
  linear: 'none'
} as const;

/** Standard scroll reveal: fade plus a small upward move. No bounce, no spin. */
export const REVEAL = {
  distance: 20,
  stagger: 0.06
} as const;

/** The signature stroke, matching the line icons' stroke width. */
export const THREAD = {
  width: 2,
  dash: '6 7'
} as const;

/**
 * True when the visitor has asked for less motion. Read at call time rather
 * than cached, because the setting can change while the page is open.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Whether this device should be given the 3D hero at all.
 *
 * Four gates, all from the brief: WebGL has to exist, the visitor must not be
 * on a data saver, must not have asked for reduced motion, and the device must
 * report enough memory. Anything that fails gets the static picture instead,
 * which carries the same composition — so failing a gate costs nothing but the
 * movement.
 */
export function canRender3D(): boolean {
  if (typeof window === 'undefined') return false;
  if (prefersReducedMotion()) return false;

  // Chromium exposes both of these; other engines expose neither, and absence
  // is treated as "no objection" rather than as a failure.
  const connection = (
    navigator as Navigator & {connection?: {saveData?: boolean}}
  ).connection;
  if (connection?.saveData) return false;

  const memory = (navigator as Navigator & {deviceMemory?: number}).deviceMemory;
  if (typeof memory === 'number' && memory < 4) return false;

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ??
      canvas.getContext('webgl') ??
      canvas.getContext('experimental-webgl');
    if (!gl) return false;
    // Release the probe context immediately; browsers cap how many may exist.
    const lose = (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context');
    lose?.loseContext();
    return true;
  } catch {
    return false;
  }
}
