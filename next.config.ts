import type { NextConfig } from "next";

const config: NextConfig = {
  output: "standalone",
  devIndicators: false,
  outputFileTracingIncludes: { "/rss.xml": ["./posts/*", "./posts/.gitkeep"] },
  serverExternalPackages: ["@shikijs/rehype"],
};

export default config;
