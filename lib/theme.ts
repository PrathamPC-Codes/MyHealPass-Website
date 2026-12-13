/**
 * Shared by the no-flash script in the layout (a server component) and the
 * toggle (a client component). It lives in its own plain module because a
 * value imported from a 'use client' file into a server component arrives as a
 * client reference, not as the string — which silently produced
 * localStorage.getItem(undefined).
 */
export const THEME_STORAGE_KEY = 'mhp-theme';
