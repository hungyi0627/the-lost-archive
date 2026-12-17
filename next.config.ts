import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/the-lost-archive",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;