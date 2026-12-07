import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Report form photos are sent with the form (up to 3 shrunk photos)
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
};

export default nextConfig;
