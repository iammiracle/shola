/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        hostname: "landingfoliocom.imgix.net",
        protocol: "https",
      },
      {
        hostname: "cdn.rareblocks.xyz",
        protocol: "https",
      },
    ],
  },
};

module.exports = nextConfig;
