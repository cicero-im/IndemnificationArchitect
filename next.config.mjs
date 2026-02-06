/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable React strict mode for development
  reactStrictMode: true,
  // Enable standalone output for optimized Docker builds
  output: 'standalone',
};

export default nextConfig;
