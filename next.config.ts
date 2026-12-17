import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/the-lost-archive",
  assetPrefix: "/the-lost-archive/",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;