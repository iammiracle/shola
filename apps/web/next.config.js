/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // The dashboard reads search params in client components without a Suspense boundary.
    missingSuspenseWithCSRBailout: false,
  },
  images: {
    remotePatterns: [
      { hostname: "landingfoliocom.imgix.net", protocol: "https" },
      { hostname: "cdn.rareblocks.xyz", protocol: "https" },
    ],
  },
};

const { withSentryConfig } = require("@sentry/nextjs");

module.exports = withSentryConfig(
  nextConfig,
  {
    // https://github.com/getsentry/sentry-webpack-plugin#options
    silent: true,
    org: "tranzactwith",
    project: "bargain-ui",
  },
  {
    // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/
    widenClientFileUpload: true,
    transpileClientSDK: true,
    tunnelRoute: "/monitoring",
    hideSourceMaps: true,
    disableLogger: true,
    automaticVercelMonitors: true,
  }
);
