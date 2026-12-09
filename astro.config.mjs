// @ts-check
import sitemap from '@astrojs/sitemap';
import { sitemapConfig } from '@justinguese/astro-kit/lib/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  output: 'static',
  site: 'https://dragon-nomad-vpn.com',
  trailingSlash: 'ignore',
  integrations: [
    sitemap(
      sitemapConfig({
        priorities: { '/': 1.0 },
        legalPaths: ['/imprint', '/privacy', '/terms', '/cookies'],
        exclude: ['/thanks'],
      }),
    ),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: { preserveSymlinks: true },
  },
});
