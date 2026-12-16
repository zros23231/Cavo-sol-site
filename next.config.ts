import type { NextConfig } from 'next'

// Static export: every page is built to plain HTML in out/ and served by
// Cloudflare as static files. The enquiry form posts to a small Worker (worker/).
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
}

export default nextConfig
