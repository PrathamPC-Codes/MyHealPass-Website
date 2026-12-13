import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  // Cloudflare Pages serves plain files, so every page is pre-rendered to HTML.
  output: 'export',
  // Emits /en/index.html instead of /en.html, which static hosts serve cleanly.
  trailingSlash: true,
  // No Next.js image server exists in a static export.
  images: {unoptimized: true},
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css'
      }
    }
  }
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
