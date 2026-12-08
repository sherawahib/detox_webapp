import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Include HTML email templates in Vercel serverless bundles (readFileSync paths).
  outputFileTracingIncludes: {
    "/api/**/*": ["./email-templates/**/*"],
    "/portal/**/*": ["./email-templates/**/*"],
  },
  async redirects() {
    return [
      {
        source: "/callenge-question",
        destination: "/challenge",
        permanent: true,
      },
      {
        source: "/result/:total",
        destination: "/results",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [
      { source: "/app-preview", destination: "/app-preview/index.html" },
      {
        // SPA routes only — never rewrite static assets (_expo, assets, favicon)
        source:
          "/app-preview/:path((?!_expo/)(?!assets/)(?!favicon\\.ico$).*)",
        destination: "/app-preview/index.html",
      },
    ];
  },
};

export default nextConfig;
