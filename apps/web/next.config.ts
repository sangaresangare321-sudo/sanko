import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        // Installed Android TWA clients must revalidate pages and public
        // resources after a server release instead of serving stale copies.
        // Fingerprinted Next.js build assets keep their normal immutable cache.
        source: "/((?!_next/static).*)",
        headers: [
          { key: "Cache-Control", value: "no-store, no-cache, must-revalidate, max-age=0" },
          { key: "Pragma", value: "no-cache" },
          { key: "Expires", value: "0" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
};

initOpenNextCloudflareForDev();

export default nextConfig;
