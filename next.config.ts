import type { NextConfig } from "next";

// Pages are plain static files. Everything personal is loaded in the browser.
// The browser tests build into their own folder, so they never replace the real site.
const nextConfig: NextConfig = { distDir: process.env.BUILD_FOLDER || ".next" };

export default nextConfig;
