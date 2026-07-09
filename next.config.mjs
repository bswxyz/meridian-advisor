/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/meridian-advisor',
  assetPrefix: '/meridian-advisor/',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
