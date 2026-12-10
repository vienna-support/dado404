import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { renderIndexHtml } from './src/content/seo.ts';
import { validateContent } from './src/content/schema.ts';
// Imported by the config, so the dev server restarts by itself when the file is saved.
import content from './src/content/content.json' with { type: 'json' };

/**
 * Content: validates src/content/content.json (an invalid file fails the
 * build) and writes its title, description and Open Graph tags into the
 * static index.html.
 */
function siteContent(): Plugin {
  return {
    name: 'dado404-content',
    buildStart() {
      const { errors, warnings } = validateContent(content);
      warnings.forEach((w) => this.warn(`content.json: ${w}`));
      if (errors.length) this.error(`src/content/content.json is invalid:\n- ${errors.join('\n- ')}`);
    },
    transformIndexHtml: { order: 'pre', handler: (html) => renderIndexHtml(html, content) },
  };
}

export default defineConfig({
  plugins: [siteContent(), react(), tailwindcss()],
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: (id) => (id.includes('node_modules/framer-motion') || id.includes('node_modules/motion') ? 'motion' : undefined),
      },
    },
  },
});
