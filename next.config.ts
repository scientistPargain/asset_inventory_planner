import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: { unoptimized: true },
  async redirects() {
    return [
      { source: "/team", destination: "/admin", permanent: false },
      { source: "/profile", destination: "/", permanent: false },
      { source: "/signup", destination: "/login", permanent: false },
      { source: "/verify-email", destination: "/login", permanent: false },
      { source: "/report", destination: "/plan?report=1", permanent: false },
    ];
  },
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
