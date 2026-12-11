import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Required for app/global-not-found.tsx (the app has multiple root layouts).
    globalNotFound: true,
    // Inline the (small) stylesheet into the HTML: removes the render-blocking CSS request
    // from the critical path. Production builds only.
    inlineCss: true,
  },
};

export default nextConfig;
