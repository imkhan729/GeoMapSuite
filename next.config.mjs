/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  experimental: {
    // Multiple root layouts ((site) + (embed)) need app/global-not-found.tsx
    // to keep the branded 404 for unmatched URLs.
    globalNotFound: true,
  },
};

export default nextConfig;
