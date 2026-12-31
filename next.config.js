/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: '/midnightclub',
  assetPrefix: '/midnightclub/',
  images: {
    unoptimized: true,
  },
};

module.exports = nextConfig;
