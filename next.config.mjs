/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: ["https://agentic-280f31f9.vercel.app", "http://localhost:3000"]
    }
  }
};

export default nextConfig;
