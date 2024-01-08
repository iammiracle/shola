/** @type {import('next').NextConfig} */
const nextConfig = {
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
