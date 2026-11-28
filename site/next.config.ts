import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {source: "/artwork", destination: "/artists", permanent: true},
      {source: "/artwork/:slug", destination: "/artists/:slug", permanent: true},
      {source: "/menus", destination: "/restaurant", permanent: true},
      {source: "/menus/:slug", destination: "/restaurant/:slug", permanent: true},
    ];
  },
  allowedDevOrigins: ["10.0.0.5"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
};

export default nextConfig;
