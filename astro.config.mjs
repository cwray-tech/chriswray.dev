// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';
import netlify from '@astrojs/netlify';

// https://astro.build/config
export default defineConfig({
  site: 'https://chriswray.dev',
  redirects: {
    '/work/havenly': '/work/tierra-ag',
  },
  adapter: netlify({
    // Avoid Deno Edge Functions local server (flaky / crashes astro dev)
    devFeatures: {
      edgeFunctions: false,
    },
  }),
  integrations: [react(), markdoc(), keystatic(), sitemap({ filter: (page) => !page.includes('/contact/thanks') })],
});
