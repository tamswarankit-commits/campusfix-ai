/** @type {import('next').NextConfig} */
const nextConfig = {
  // "pg" is a Node.js database driver; keep it out of the client bundle.
  serverExternalPackages: ["pg"],
};

export default nextConfig;
