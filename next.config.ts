import type { NextConfig } from 'next'

// The language this build is for (scripts/build.mjs builds each in turn). `NEXT_PUBLIC_LOCALE=ar pnpm dev` works on one.
const locale = process.env.NEXT_PUBLIC_LOCALE || 'en'

// Static export: every page is built to plain HTML in out/ and served by
// Cloudflare as static files. The enquiry form posts to a small Worker (worker/).
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  // The saved cache does not notice that postcss.config.mjs changes with the language, and once gave the Arabic
  // build another language's left-to-right styles.
  experimental: { turbopackFileSystemCacheForBuild: false },
  ...(locale === 'en' ? {} : { basePath: `/${locale}` }),
  turbopack: {
    // only this language's words and typefaces go into the build
    resolveAlias: {
      '@dict': `./content/i18n/${locale}.json`,
      '@dict-journal': `./content/i18n/journal/${locale}.json`,
      '@fonts': `./src/fonts/${locale}.ts`,
    },
  },
}

export default nextConfig
