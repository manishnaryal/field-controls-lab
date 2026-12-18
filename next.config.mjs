/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  outputFileTracingIncludes: {
    "/*": ["./content/**/*.mdx", "./curriculum/**/*.md"],
  },
};
export default nextConfig;
