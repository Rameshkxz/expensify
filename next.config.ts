import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // data import sends the whole export file; Vercel caps bodies at 4.5mb
    serverActions: { bodySizeLimit: "4mb" },
  },
  async headers() {
    return [
      {
        // always fetch the latest service worker, never a cached copy
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
};

export default nextConfig;
