import type { NextConfig } from "next";

const config: NextConfig = {
  images: {
    // Photos uploaded through the admin portal live on Vercel Blob.
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  experimental: {
    // Uploaded photos are resized in the browser first, but leave headroom.
    serverActions: { bodySizeLimit: "5mb" },
  },
};

export default config;
