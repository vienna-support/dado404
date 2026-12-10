/**
 * Build-time SEO: turns content.json into the static <html lang/dir>, <title>,
 * description and Open Graph tags of index.html, so crawlers that do not run
 * JavaScript read the real metadata. Used by the Vite plugin in vite.config.ts
 * (dev server and production build). No imports besides the schema, no DOM.
 */
import { validateContent, type SiteContent } from './schema.ts';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function headTags(c: SiteContent): string {
  const m = c.meta;
  return [
    `<title>${escape(m.title)}</title>`,
    `<meta name="description" content="${escape(m.description)}" />`,
    `<meta property="og:title" content="${escape(m.openGraph.title)}" />`,
    `<meta property="og:description" content="${escape(m.openGraph.description)}" />`,
    `<meta property="og:type" content="${escape(m.openGraph.type)}" />`,
    `<meta property="og:locale" content="${escape(m.openGraph.locale)}" />`,
    `<meta property="og:site_name" content="${escape(c.brand.name)}" />`,
  ].join('\n    ');
}

/** Fills the placeholders of index.html. Throws (and so fails the build) on invalid content. */
export function renderIndexHtml(html: string, raw: unknown): string {
  const { errors } = validateContent(raw);
  if (errors.length) throw new Error(`src/content/content.json is invalid:\n- ${errors.join('\n- ')}`);
  const c = raw as SiteContent;
  const out = html
    .replace('%CONTENT_LANG%', escape(c.meta.lang))
    .replace('%CONTENT_DIR%', escape(c.meta.dir))
    .replace('<!-- %CONTENT_HEAD% -->', headTags(c));
  if (/%CONTENT_|CONTENT_HEAD/.test(out)) throw new Error('index.html: a content placeholder was not filled');
  if (!out.includes('<title>') || !out.includes('og:title')) throw new Error('index.html: the <!-- %CONTENT_HEAD% --> placeholder is missing, so no SEO tags would be written');
  return out;
}
