import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
    : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Lets phones/tablets on the same Wi-Fi open the dev server (e.g. http://192.168.29.9:PORT).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  // Uploaded files and the dev database are runtime data, never part of the deployment bundle.
  outputFileTracingExcludes: {
    "/*": ["./storage/**/*", "./prisma/*.db", "./prisma/*.db-journal"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [50, 60, 70, 75, 80, 90],
    localPatterns: [{ pathname: "/media/**" }, { pathname: "/images/**" }],
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "i.vimeocdn.com" },
    ],
  },
  experimental: {
    serverActions: {
      // Admin forms may include image uploads. Large video uploads use /api/admin/media (streamed).
      bodySizeLimit: "12mb",
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
