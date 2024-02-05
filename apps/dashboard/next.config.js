/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    missingSuspenseWithCSRBailout: false,
  },
  images: {
    remotePatterns: [
      {
        hostname: "landingfoliocom.imgix.net",
        protocol: "https",
      },
    ],
  },
};

module.exports = nextConfig;
