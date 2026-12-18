import type {MetadataRoute} from 'next';
import {absoluteUrl, hasSiteUrl} from '@/lib/site';

/*
 * A metadata route is a Route Handler, and `output: 'export'` needs every
 * handler marked static or it refuses to build: there is no server later on to
 * run it. Both files are pure functions of the build, so this is a statement
 * of fact rather than a workaround.
 */
export const dynamic = 'force-static';


/**
 * robots.txt deliberately blocks nothing.
 *
 * It is tempting to add `Disallow: /en/privacy/` and the rest, but that would
 * do the opposite of what it looks like. Disallow tells a crawler not to
 * FETCH the page — so it never reads the `noindex` the page carries, and the
 * page can still be listed in search results on the strength of links to it,
 * with no description. The noindex is the stronger instruction, and blocking
 * the page is what switches it off.
 *
 * So: everything may be fetched, and the pages that should not be listed say
 * so themselves. That covers the legal drafts, the styleguide, the root
 * redirect, and — until they are signed off — Hindi and Marathi.
 */
export default function robots(): MetadataRoute.Robots {
  const sitemap = absoluteUrl('/sitemap.xml');

  return {
    rules: {userAgent: '*', allow: '/'},
    // Only worth naming when there is an address to name it at.
    ...(hasSiteUrl && sitemap ? {sitemap} : {})
  };
}
