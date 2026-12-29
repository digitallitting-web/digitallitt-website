import type { NextConfig } from "next";

// file names are not hashed, so replaced models and photos must be able to reach returning visitors
const week = [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }];

const config: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  poweredByHeader: false,
  images: { formats: ["image/webp"], deviceSizes: [420, 640, 828, 1080, 1280, 1600, 1920] },
  async headers() {
    return [
      { source: "/models/:path*", headers: week },
      { source: "/photos/:path*", headers: week },
      { source: "/basis/:path*", headers: week },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default config;
