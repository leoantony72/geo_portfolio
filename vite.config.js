import { existsSync, readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { getSiteContent } from './src/content.js';

const contentFile = new URL('./content.json', import.meta.url);
const assets = new URL('./public/assets/', import.meta.url);

function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value ?? '').replace(/[&<>"']/g, character => entities[character]);
}

const pageMetadata = {
  name: 'portfolio-page-metadata',
  transformIndexHtml(html) {
    const data = JSON.parse(readFileSync(contentFile, 'utf8').replace(/^\uFEFF/u, ''));
    const { name, seo, identity, theme, publicProjects } = getSiteContent(data);
    for (const { image } of publicProjects) {
      if (!existsSync(new URL(encodeURIComponent(image.file), assets))) {
        throw new Error('Missing project image: public/assets/' + image.file);
      }
    }
    const title = seo.title ?? name + ' - ' + identity.role;
    return html
      .replace('<html lang="en">', () => '<html lang="' + escapeHtml(seo.language) + '">')
      .replace('<!-- page metadata -->', () => [
        '<meta name="theme-color" content="' + theme.background + '">',
        '<meta name="description" content="' + escapeHtml(seo.description) + '">',
        '<title>' + escapeHtml(title) + '</title>',
        '<style>:root { --bg: ' + theme.background + '; --lime: ' + theme.accent + '; }</style>'
      ].join('\n  '));
  }
};

export default defineConfig({
  base: './',
  plugins: [react(), pageMetadata]
});
