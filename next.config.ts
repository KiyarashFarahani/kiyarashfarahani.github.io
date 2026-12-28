import type { NextConfig } from "next";
import { resolve } from "path";

const nextConfig: NextConfig = {
  ...(process.env.PAGES_BUILD === "1" ? { output: "export", trailingSlash: true, images: { unoptimized: true } } : {}),
  experimental: { turbopackFileSystemCacheForDev: false },
  turbopack: {
    root: resolve(__dirname),
  },
};

export default nextConfig;
