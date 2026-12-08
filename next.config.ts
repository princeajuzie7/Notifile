import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Drop 2048/3840 so next/image never serves 4K candidates for marketing screenshots.
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
};

export default nextConfig;
