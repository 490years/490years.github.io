import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: `npm run build` writes the site to out/, which GitHub Pages serves.
  output: 'export',
  // One page at "/", so clean URLs without a trailing slash.
  trailingSlash: false,
  images: {
    // Static export has no image optimiser. Images are plain <img> tags, see content/.
    unoptimized: true,
  },
  // Stop Turbopack picking up a stray lockfile higher up the user's folder tree.
  turbopack: { root: projectRoot },
  // Do not generate AGENTS.md or upgrade notes in this repo.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
