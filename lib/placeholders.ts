/*
 * Values that are standing in for something real, and must never be published
 * as a claim.
 *
 * The company name is the one that matters. "LLP" is not a word, it is a legal
 * designation naming an entity on the register at the Ministry of Corporate
 * Affairs. Writing it on a live page asserts that the entity exists. While the
 * site is noindex and says early access is not open, nobody can rely on it and
 * no harm is done — which is exactly why it is easy to forget, and why the
 * danger is the day the site goes live with it still there.
 *
 * So the name stays, for building against, and scripts/check-not-live.mjs
 * refuses to publish while any of these is still in the built pages. The
 * decision is taken once, here, rather than depending on anyone remembering it
 * at the moment of launch.
 */
export const standingIn = [
  // A working name while registration has not happened. See docs/OPEN_QUESTIONS.md.
  'PP Healthcare Solutions LLP',
  // The bracket conventions used elsewhere for a fact that is not settled.
  '[To be confirmed',
  '[FILL IN',
  '[पुष्टि होनी बाकी',
  '[निश्चित व्हायचे आहे'
];
