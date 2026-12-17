/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ["192.168.1.42"],
  serverExternalPackages: [],
};

export default nextConfig;
