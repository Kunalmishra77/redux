import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // contractor PDFs (up to 4 MB) go through a server action; the default is 1 MB, Vercel stops at 4.5 MB
  experimental: { serverActions: { bodySizeLimit: '4.5mb' } },
};

export default nextConfig;
