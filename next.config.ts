import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.appifly-cdn.sohanfahad.dev",
      },
    ],
  },
};

export default nextConfig;
