// npm run content:check — validates src/content/content.json without building.
import { readFileSync } from 'node:fs';
import { validateContent } from '../src/content/schema.ts';

let raw;
try {
  raw = JSON.parse(readFileSync(new URL('../src/content/content.json', import.meta.url), 'utf8'));
} catch (e) {
  console.error(`✗ content.json is not valid JSON: ${e.message}`);
  process.exit(1);
}
const { errors, warnings } = validateContent(raw);
warnings.forEach((w) => console.warn(`! ${w}`));
if (errors.length) {
  errors.forEach((e) => console.error(`✗ ${e}`));
  process.exit(1);
}
console.log(`✓ content.json is valid (${raw.echoes.length} echoes${warnings.length ? `, ${warnings.length} warning(s)` : ''})`);
