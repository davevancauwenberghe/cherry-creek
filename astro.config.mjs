// @ts-check
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { rulesPublished } from './src/config/rules.ts';

// Canonical origin used for <link rel="canonical">, Open Graph and the sitemap.
const site = process.env.SITE_URL || 'https://cherrycreek.app';

/**
 * Bundle server dependencies into dist/ so the runtime image needs no
 * node_modules at all. Build only: in `astro dev` it would also pull
 * CommonJS packages into Vite's ES module runner, which fails with
 * "require is not defined".
 * @returns {import('vite').Plugin}
 */
function bundleServerDependencies() {
  return {
    name: 'cherry-creek:bundle-server-dependencies',
    config: (_, { command }) => (command === 'build' ? { ssr: { noExternal: true } } : {}),
  };
}

export default defineConfig({
  site,
  // Pages are prerendered to static HTML. Only /api/status and /healthz run
  // on demand, served by the small standalone Node server.
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  trailingSlash: 'never',
  // Preserve single spaces between inline elements (Astro 7 defaults to 'jsx').
  compressHTML: true,
  integrations: [
    sitemap({
      // The rules placeholder is noindex, so keep it out until rules exist.
      filter: (page) => rulesPublished || !/\/rules\/?$/.test(page),
    }),
  ],
  vite: {
    plugins: [tailwindcss(), bundleServerDependencies()],
    // Never inline scripts into the HTML: the Content Security Policy only
    // allows scripts served as files (see server/security-headers.mjs).
    build: { assetsInlineLimit: 0 },
  },
  server: { host: true },
});
