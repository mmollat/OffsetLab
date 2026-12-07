/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: "/fitment/audi/8y-a3-s3-rs3",
        destination: "/fitment/audi/8y-a3-s3-rs-3",
        permanent: true,
      },
    ];
  },
  experimental: {
    typedRoutes: true,
  },
};

export default nextConfig;
