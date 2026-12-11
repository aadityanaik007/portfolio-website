import type { NextConfig } from "next";

/*
 * Cache Components is deliberately left off. Every page on this site is static, and without it
 * `dynamicParams = false` makes unknown project and experience slugs return a real 404 status.
 * (With Cache Components on, those URLs show the 404 page but respond with 200 + noindex.)
 */
const nextConfig: NextConfig = {
  turbopack: {
    // Pin the project root so a stray lockfile in a parent folder is never picked up.
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
