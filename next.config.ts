import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cloudflare Pages sets CF_PAGES_COMMIT_SHA at build time; /api/version reports it.
  env: {
    NEXT_PUBLIC_COMMIT_SHA: process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || "",
  },
};

export default nextConfig;
