/** @type {import('next').NextConfig} */
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
  buildExcludes: [/middleware-manifest\.json$/],
});

const nextConfig = {
  // Static export for GitHub Pages - uncomment when deploying to GitHub Pages
  // and add generateStaticParams() to all dynamic route pages
  // output: 'export',
  // trailingSlash: true,
  // basePath: '/ecm-saha-pwa',
  // assetPrefix: '/ecm-saha-pwa/',
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ['192.168.1.6', '192.168.1.*'],
};

module.exports = withPWA(nextConfig);
