import type { NextConfig } from "next";

const LEGACY_BANK_SLUGS = [
  "bpi",
  "bdo",
  "metrobank",
  "unionbank",
  "rcbc",
  "eastwest",
  "security-bank",
  "bankcom",
  "chinabank",
  "maybank",
];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      ...LEGACY_BANK_SLUGS.map((slug) => ({
        source: `/${slug}-credit-card-promos-philippines`,
        destination: `/${slug}-credit-card-promos`,
        permanent: true,
      })),
      {
        source: "/credit-card-promos-philippines",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
