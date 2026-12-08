import type { NextConfig } from "next";

// Sitio 100 % estático para GitHub Pages. En Pages el sitio vive en /fittrack,
// así que el build de despliegue define NEXT_PUBLIC_BASE_PATH=/fittrack.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
