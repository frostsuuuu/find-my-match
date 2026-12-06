import type { NextConfig } from "next";

// Le site est publié sur GitHub Pages, à l'adresse
// https://frostsuuuu.github.io/find-my-match/ : d'où l'export statique
// et le sous-dossier "/find-my-match" (NEXT_PUBLIC_BASE_PATH).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
