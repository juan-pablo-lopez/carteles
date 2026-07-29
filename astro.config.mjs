// @ts-check
import { defineConfig } from 'astro/config';

// Cloudflare Pages: se sirve en la raíz de https://carteles.pages.dev/
export default defineConfig({
  site: 'https://carteles.pages.dev',
  build: {
    // Emite foo/index.html para que las URLs limpias funcionen sin rewrites.
    // Importa aquí: la URL del QR queda /valio-la-pena/ y no /valio-la-pena.html.
    format: 'directory',
  },
});
