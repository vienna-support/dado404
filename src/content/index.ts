/**
 * All website text comes from src/content/content.json (the single source of
 * truth; see the README, "Editing the content"). This module types it,
 * validates it and derives what the components need. Components import from
 * here, never from the JSON directly, and hold no text of their own.
 *
 * The same JSON also generates the static <title>, description and Open Graph
 * tags of index.html at build time (vite.config.ts), and an invalid file fails
 * the build, so a broken text never reaches production.
 */
import raw from './content.json';
import { validateContent, withBrand, type EchoEntry, type SiteContent } from './schema';

const result = validateContent(raw);
if (result.errors.length) {
  // The build already refuses invalid content; this guards the dev server.
  throw new Error(`content.json is invalid:\n- ${result.errors.join('\n- ')}`);
}
if (import.meta.env.DEV) result.warnings.forEach((w) => console.warn(`content.json: ${w}`));

export const content = raw as unknown as SiteContent;

/** Ready-to-use labels with the brand filled in. */
export const brand = {
  name: content.brand.name,
  homeLinkLabel: withBrand(content.brand.homeLinkLabel, content.brand.name),
};

/**
 * Digital Echoes: the phrase collection, normalised.
 *
 * Ambient cultural references, never profiles, accusations or quotations
 * attributed to anyone (including the people in the artwork or the stickers).
 * An entry is a plain string, or { text, weight?, ember? }: weight 2 comes up
 * about twice as often, ember false is never shown in orange.
 */
const norm = (e: EchoEntry) => (typeof e === 'string' ? { text: e.trim(), weight: 1, ember: true } : { weight: 1, ember: true, ...e, text: e.text.trim() });
export const expressionEntries = Array.from(new Map(content.echoes.map((e) => [norm(e).text, norm(e)])).values());
export const expressions: readonly string[] = expressionEntries.map((e) => e.text);
