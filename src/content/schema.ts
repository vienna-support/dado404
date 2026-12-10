/**
 * The shape of src/content/content.json, and its validation.
 *
 * Used in three places: the app (typed access), the Vite build (the build
 * fails on invalid content, and the SEO tags in index.html are generated from
 * it) and `npm run content:check`. No imports, so Node can run it as is.
 */

/**
 * An echo: a plain string, or an object for finer control:
 *   weight   whole number 1–10, default 1: how often it comes up relative to the others
 *   enabled  default true; false keeps it in the file but never shows it
 *   ember    default true; false never shows it in orange
 */
export type EchoEntry = string | { text: string; weight?: number; enabled?: boolean; ember?: boolean };
export type NarrativePart = { text: string; highlight?: boolean };

export type SiteContent = {
  meta: {
    lang: string;
    dir: 'rtl' | 'ltr';
    title: string;
    description: string;
    openGraph: { title: string; description: string; type: string; locale: string };
  };
  brand: { name: string; homeLinkLabel: string };
  hero: {
    titleLines: string[];
    headline: string;
    support: string;
    narrative: NarrativePart[];
    artworkAlt: string;
  };
  navigation: { lightToggle: { label: string; tooltipOn: string; tooltipOff: string } };
  stickers: {
    labels: { dadoAlien: string; manAlien: string; manThinking: string };
    thinkingEcho: string;
  };
  footer: { platform: string; signature: string; domain: string };
  echoes: EchoEntry[];
};

export type ValidationResult = { errors: string[]; warnings: string[] };

type Rule = 'string' | 'text' | { object: Record<string, Rule> } | { array: Rule; min: number; max: number } | { enum: string[] } | 'echo' | 'narrative';

// `text`: a non-empty string without leading or trailing spaces. `string`: any non-empty string (spaces allowed, e.g. narrative glue).
const SHAPE: Record<string, Rule> = {
  meta: {
    object: {
      lang: 'text',
      dir: { enum: ['rtl', 'ltr'] },
      title: 'text',
      description: 'text',
      openGraph: { object: { title: 'text', description: 'text', type: 'text', locale: 'text' } },
    },
  },
  brand: { object: { name: 'text', homeLinkLabel: 'text' } },
  hero: {
    object: {
      titleLines: { array: 'text', min: 1, max: 3 },
      headline: 'text',
      support: 'text',
      narrative: { array: 'narrative', min: 1, max: 20 },
      artworkAlt: 'text',
    },
  },
  navigation: { object: { lightToggle: { object: { label: 'text', tooltipOn: 'text', tooltipOff: 'text' } } } },
  stickers: {
    object: {
      labels: { object: { dadoAlien: 'text', manAlien: 'text', manThinking: 'text' } },
      thinkingEcho: 'text',
    },
  },
  footer: { object: { platform: 'text', signature: 'text', domain: 'text' } },
  echoes: { array: 'echo', min: 1, max: 300 },
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/** Checks content.json. Keys starting with "$" or "_" (e.g. "$schema", "_note") are allowed anywhere, for editors and notes. */
export function validateContent(raw: unknown): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const check = (v: unknown, rule: Rule, path: string): void => {
    if (rule === 'string' || rule === 'text') {
      if (typeof v !== 'string' || !v.trim()) return void errors.push(`${path}: must be a non-empty text`);
      if (rule === 'text' && v !== v.trim()) errors.push(`${path}: remove the spaces at the start or end`);
      return;
    }
    if (rule === 'narrative') {
      if (!isObj(v)) return void errors.push(`${path}: must be { "text": "…" } or { "text": "…", "highlight": true }`);
      extraKeys(v, ['text', 'highlight'], path);
      // Plain fragments may be just a space (glue between two highlights); highlighted ones need words.
      if (typeof v.text !== 'string' || !v.text.length) errors.push(`${path}.text: must be a non-empty text`);
      else if (v.highlight && !v.text.trim()) errors.push(`${path}.text: a highlighted fragment needs text`);
      if (v.highlight !== undefined && typeof v.highlight !== 'boolean') errors.push(`${path}.highlight: must be true or false`);
      if (v.highlight && typeof v.text === 'string' && v.text !== v.text.trim()) errors.push(`${path}.text: a highlighted fragment cannot start or end with a space`);
      return;
    }
    if (rule === 'echo') {
      const text = typeof v === 'string' ? v : isObj(v) ? v.text : undefined;
      if (isObj(v)) {
        extraKeys(v, ['text', 'weight', 'enabled', 'ember'], path);
        if (v.weight !== undefined && (typeof v.weight !== 'number' || !Number.isInteger(v.weight) || v.weight < 1 || v.weight > 10))
          errors.push(`${path}.weight: must be a whole number from 1 to 10 (use "enabled": false to hide a phrase)`);
        if (v.enabled !== undefined && typeof v.enabled !== 'boolean') errors.push(`${path}.enabled: must be true or false`);
        if (v.ember !== undefined && typeof v.ember !== 'boolean') errors.push(`${path}.ember: must be true or false`);
      } else if (typeof v !== 'string') return void errors.push(`${path}: must be a text, or { "text": "…", "weight": 1, "enabled": true, "ember": true }`);
      check(text, 'text', typeof v === 'string' ? path : `${path}.text`);
      if (typeof text === 'string' && words(text) > 5) warnings.push(`${path}: "${text}" has ${words(text)} words; echoes read best with 1–4 (longer ones may find no room and are then skipped)`);
      return;
    }
    if ('enum' in rule) {
      if (typeof v !== 'string' || !rule.enum.includes(v)) errors.push(`${path}: must be one of ${rule.enum.map((e) => `"${e}"`).join(', ')}`);
      return;
    }
    if ('array' in rule) {
      if (!Array.isArray(v)) return void errors.push(`${path}: must be a list [ … ]`);
      if (v.length < rule.min || v.length > rule.max) errors.push(`${path}: must have ${rule.min}–${rule.max} entries (has ${v.length})`);
      v.forEach((item, i) => check(item, rule.array, `${path}[${i}]`));
      return;
    }
    if (!isObj(v)) return void errors.push(`${path}: must be an object { … }`);
    extraKeys(v, Object.keys(rule.object), path);
    for (const [k, r] of Object.entries(rule.object)) check(v[k], r, path ? `${path}.${k}` : k);
  };
  const extraKeys = (v: Record<string, unknown>, allowed: string[], path: string) => {
    for (const k of Object.keys(v)) if (!allowed.includes(k) && !k.startsWith('$') && !k.startsWith('_')) errors.push(`${path ? path + '.' : ''}${k}: unknown key (typo?) — allowed: ${allowed.join(', ')}`);
  };

  check(raw, { object: SHAPE }, '');
  if (errors.length) return { errors, warnings };

  const c = raw as SiteContent;
  // Echoes: no phrase twice (enabled or not), at least one shown.
  const seen = new Map<string, number>();
  c.echoes.forEach((e, i) => {
    const t = (typeof e === 'string' ? e : e.text).trim();
    if (seen.has(t)) errors.push(`echoes[${i}]: "${t}" is already echoes[${seen.get(t)}] (duplicate)`);
    else seen.set(t, i);
  });
  const shown = c.echoes.filter((e) => typeof e === 'string' || e.enabled !== false);
  if (!shown.length) errors.push('echoes: every entry is disabled; at least one must be shown');
  const thinking = c.echoes.find((e) => typeof e !== 'string' && e.enabled === false && e.text.trim() === c.stickers.thinkingEcho);
  if (thinking) warnings.push(`stickers.thinkingEcho: "${c.stickers.thinkingEcho}" is disabled in echoes but the thinking-man sticker still shows it (it has its own setting)`);
  if (!c.brand.homeLinkLabel.includes('{brand}') && !c.brand.homeLinkLabel.includes(c.brand.name))
    warnings.push('brand.homeLinkLabel: does not mention the brand (use {brand} to insert brand.name)');
  if (c.meta.title.length > 70) warnings.push(`meta.title: ${c.meta.title.length} characters; search engines show about 60`);
  if (c.meta.description.length > 170) warnings.push(`meta.description: ${c.meta.description.length} characters; search engines show about 155–160`);
  for (const t of c.hero.titleLines) if (t.length > 14) warnings.push(`hero.titleLines: "${t}" is long for the large title; check it on mobile`);
  if (c.hero.headline.length > 60) warnings.push('hero.headline: longer than 60 characters; check it on mobile');
  if (/\s/.test(c.footer.domain) || !c.footer.domain.includes('.')) warnings.push(`footer.domain: "${c.footer.domain}" does not look like a domain name`);
  if (c.footer.platform.length + c.footer.signature.length > 70) warnings.push('footer: platform + signature longer than 70 characters; the footer may wrap on phones');
  if (c.hero.support.length > 140) warnings.push('hero.support: longer than 140 characters; check it on mobile');
  return { errors, warnings };
}

/** Fills the "{brand}" placeholder. */
export const withBrand = (text: string, brand: string) => text.replaceAll('{brand}', brand);
