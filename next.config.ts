import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A local check build can use its own folder (NEXT_DIST_DIR=.next-build) so it doesn't clash with a running `next dev`.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Put <title> and the icon in <head> right away for every browser (not streamed in later),
  // so the tab never shows the bare URL and a globe while a page loads.
  htmlLimitedBots: /.*/,
  // Self-hosted fonts never change under the same name: let browsers keep them for a year.
  async headers() {
    return [{ source: "/fonts/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
};

export default nextConfig;
