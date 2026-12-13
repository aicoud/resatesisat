import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import wix from '@wix/astro';
import wixHosting from '@wix/astro-wix-hosting-adapter';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://www.resatesisat.com',
  trailingSlash: 'never',
  adapter: wixHosting(),
  integrations: [react(), wix()],
  vite: { plugins: [tailwindcss()] }
});
