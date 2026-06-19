/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Inter is loaded via a <link> in the root layout. We disable Next's
  // build-time font inlining so the production build never needs network
  // access to fonts.googleapis.com (keeps CI / sandboxed builds hermetic).
  optimizeFonts: false,
};
export default nextConfig;
