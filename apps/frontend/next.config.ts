import { existsSync } from "node:fs";
import type { NextConfig } from "next";

const ROOT_ENV_FILE = "../../.env";
const DEFAULT_API_PROXY_TARGET = "http://localhost:4000";

// The monorepo keeps one .env at the root; Next only looks in the app folder.
if (existsSync(ROOT_ENV_FILE)) {
  process.loadEnvFile(ROOT_ENV_FILE);
}

const apiProxyTarget = process.env.API_PROXY_TARGET ?? DEFAULT_API_PROXY_TARGET;

const nextConfig: NextConfig = {
  allowedDevOrigins: ["kept.local"],
  experimental: {
    // Turbopack doesn't track the globals.css behind each stylesheet's @reference,
    // so a cached CSS error would otherwise survive a dev restart.
    turbopackFileSystemCacheForDev: false,
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiProxyTarget}/:path*` }];
  },
};

export default nextConfig;
