import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  poweredByHeader: false,
  // Server Actions default to a 1MB body cap; the logo upload action needs
  // room for a 2MB image plus multipart overhead.
  experimental: {
    serverActions: {
      bodySizeLimit: "3mb",
    },
  },
  // Cache Components (PPR-style) requires every dynamic data access —
  // auth(), cookies(), searchParams — to be wrapped in Suspense or cached.
  // This app is a fully session-gated dashboard with no static marketing
  // pages, so every route is legitimately dynamic; that tradeoff doesn't
  // pay off here, so it stays off.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
