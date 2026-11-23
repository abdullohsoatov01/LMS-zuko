import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A local check build can use its own folder (NEXT_DIST_DIR=.next-build) so it doesn't clash with a running `next dev`.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // The methodology deck is read from disk at request time, so it must ship with the function.
  outputFileTracingIncludes: { "/teacher/metodika": ["./src/content/metodika.html"] },
};

export default nextConfig;
