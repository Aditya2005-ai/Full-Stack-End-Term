import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "github.com" },
    ],
  },
  transpilePackages: ["three"],
  serverExternalPackages: ["@react-pdf/renderer"],
};

export default nextConfig;
