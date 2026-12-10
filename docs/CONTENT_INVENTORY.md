# Dado404 (التطبيقة السوداء): Content Inventory

Complete inventory of all website text in the repository at commit `3166cd7` (branch `main`). Generated 2026-12-10.

All text is reproduced exactly as it is in the source: Tunisian dialect, Arabic spelling, diacritics (shadda), punctuation (`...`, `،`, `؛`, `:`, `—`) and spacing are preserved. Nothing has been translated, corrected or rewritten. This document is analysis only; no website file was changed.

## Scope and method

- **Scanned:** `index.html`, everything under `src/` (components, content, config, lib, hooks), `public/` (favicon, stickers), `scripts/`, `deploy/`, `art/`, `Dockerfile`, `docker-compose.yml`, `README.md`. Excluded: `node_modules/`, `dist/` (build output, a copy of the same source) and the local zip archive.
- **Method:** a full search for every Arabic character in the repository, plus a review of every text-bearing attribute (`alt`, `aria-label`, `title`, `<meta>`) and every JSX text node. Every entry below was re-checked against its exact source line when this report was generated.
- **No text in images or JSON:** the repository has no JSON content files and no i18n files. `public/favicon.svg` is a pixel mark without text. The four sticker images (`public/stickers/*.webp`) and the hero artwork are images, not text (the «23» on the rocket and the shirt is part of the artwork, so it is not listed as website text).
- **No English UI text:** the page itself contains no visible Latin-script copy. The only Latin text is code identifiers, comments and documentation.
- **Line numbers** point to where the text is defined. When a component renders it elsewhere, the rendering location is given under “Where it appears”.

## Where text is defined

| File | Contents |
|---|---|
| `index.html` | SEO title, meta description, Open Graph title and description, page language `ar-TN`, direction `rtl` |
| `src/content/copy.ts` | Brand name, hero title lines, statement, supporting line, narrative fragments, artwork alt text (object constants `project`, `artwork`) |
| `src/content/expressions.ts` | The Digital Echoes phrase collection (array `expressionCollection`, 25 entries) |
| `src/components/MinimalNavigation.tsx` | Brand link `aria-label`, light-toggle label and its two tooltips (inline in the component) |
| `src/components/StickerEngine.tsx` | Three sticker `aria-label`s (constant `ASSETS`) and one hard-coded echo request (`للمصداقية`) |
| `src/components/Hero.tsx`, `HeroArtwork.tsx`, `ShadowEchoes.tsx`, `PixelEnvironment.tsx` | Render the text above. They define no new copy. `ShadowEchoes` builds the floating phrases dynamically, and `PixelEnvironment` redraws a leaving phrase into an off-screen canvas to turn it into pixels (same text, never visible as text there) |

## Summary

| Measure | Count |
|---|---|
| Text entries (each place a text is defined and used by the website) | **50** |
| ↳ plus 1 assembled sentence (the narrative, joined at runtime from 7 fragments) | 51 rows in the master table |
| Unique texts (exact, ignoring surrounding spaces; Arabic only) | **44** |
| Unique phrases (unique texts of two or more words) | **33** |
| Unique single-word texts | 11 |
| Unique words | **95** |
| Total word occurrences across all entries | 150 |
| Texts duplicated exactly (appear in more than one entry) | 6 |
| Non-rendered mentions (comments, documentation, container label) | 11 |

Counting rules: a **word** is a whitespace-separated token containing Arabic letters, with surrounding punctuation (`. … ، ؛ : — « »`) removed for counting only. Spelling, diacritics and the attached letters (و، ل، ب، ال) are left exactly as written, so `الضوء` and `ضوء` would count as different words. A **phrase** is a unique text with at least two words. The standalone `.` of the narrative is counted as an entry but not as a text or word.

### Entries by category

| Category | Entries |
|---|---|
| SEO titles, descriptions and metadata | 4 |
| Navigation (brand link) | 1 |
| Hidden accessibility text (aria-label, alt) | 5 |
| Hero section (title, subtitle, description, narrative) | 11 |
| Buttons and tooltips | 3 |
| Animated / floating / disappearing text (Digital Echoes) | 26 |

## 1. Master table: every text entry

Legend for **Behaviour**: *Static* never changes after load (an entrance animation may play once). *Animated* moves, appears or disappears continuously. *Interactive* responds to the user. *Dynamic* is generated or shown at runtime.

| # | Exact original text | Category | Source | Where it appears | Behaviour | Device | Visibility | Duplicated elsewhere? |
|---|---|---|---|---|---|---|---|---|
| T01 | التطبيقة السوداء — مصير جيل كامل... مجهول. | SEO: document `<title>` | `index.html:8` | Browser tab, bookmarks, search results | Static | Both | Not on page (metadata) | Unique |
| T02 | التطبيقة السوداء: تجربة رقمية تونسية بين الضوء والظلام. مصير جيل كامل... مجهول. كشف واقع التيك توك التونسي. | SEO: meta description | `index.html:9` | Search result snippet | Static | Both | Not on page (metadata) | Unique |
| T03 | التطبيقة السوداء | SEO: Open Graph title | `index.html:10` | Link previews (social / messaging) | Static | Both | Not on page (metadata) | Exact duplicate: `src/content/copy.ts:12`; Also contained in: `index.html:8`, `index.html:9`, `src/components/MinimalNavigation.tsx:30` |
| T04 | مصير جيل كامل... مجهول. كشف واقع التيك توك التونسي. | SEO: Open Graph description | `index.html:11` | Link previews (social / messaging) | Static | Both | Not on page (metadata) | Also contained in: `index.html:9` |
| T05 | التطبيقة السوداء | Brand / navigation (header link text) | `src/content/copy.ts:12` | Header, top right: brand link next to the pixel mark (rendered at src/components/MinimalNavigation.tsx:33) | Animated entrance (header fades in, 1 s), then static; link (interactive) | Both | Visible | Exact duplicate: `index.html:10`; Also contained in: `index.html:8`, `index.html:9`, `src/components/MinimalNavigation.tsx:30` |
| T06 | التطبيقة السوداء: الصفحة الرئيسية | Accessibility label (brand link aria-label) | `src/components/MinimalNavigation.tsx:30` | Read by screen readers for the header brand link; built from project.name + ": الصفحة الرئيسية" | Static; on an interactive link | Both | Hidden (screen readers only) | Unique |
| T07 | التطبيقة | Hero title, line 1 (h1) | `src/content/copy.ts:13` | Hero title, first line, warm white (rendered at src/components/Hero.tsx:116) | Animated entrance (slides up, 0.05 s delay, 0.9 s), then static | Both | Visible | Also contained in: `index.html:8`, `index.html:9`, `index.html:10`, `src/content/copy.ts:12`, `src/components/MinimalNavigation.tsx:30` |
| T08 | السوداء | Hero title, line 2 (h1) | `src/content/copy.ts:13` | Hero title, second line, orange (rendered at src/components/Hero.tsx:119) | Animated entrance (slides up, 0.15 s delay, 0.9 s), then static | Both | Visible | Also contained in: `index.html:8`, `index.html:9`, `index.html:10`, `src/content/copy.ts:12`, `src/components/MinimalNavigation.tsx:30` |
| T09 | مصير جيل كامل... مجهول. | Hero subtitle / statement | `src/content/copy.ts:14` | Under the title, after the small orange line (rendered at src/components/Hero.tsx:126) | Animated entrance (fade + rise, 0.3 s delay), then static | Both | Visible | Also contained in: `index.html:8`, `index.html:9`, `index.html:11` |
| T10 | كشف واقع التيك توك التونسي | Hero supporting line / description | `src/content/copy.ts:15` | Under the statement (rendered at src/components/Hero.tsx:131) | Animated entrance (fade + rise, 0.4 s delay), then static | Both | Visible | Also contained in: `index.html:9`, `index.html:11` |
| T11 | «من » (with surrounding spaces) | Hero narrative fragment (plain) | `src/content/copy.ts:18` | Hero narrative line under the thin divider (rendered at src/components/Hero.tsx:136–144) | Animated entrance (fade + rise, 0.5 s delay), then static | Both | Visible | Unique |
| T12 | كبس كبس | Hero narrative fragment (quoted, bold, `<q>`) | `src/content/copy.ts:19` | Hero narrative line under the thin divider (rendered at src/components/Hero.tsx:136–144) | Animated entrance (fade + rise, 0.5 s delay), then static | Both | Visible | Exact duplicate: `src/content/expressions.ts:19`; Also contained in: `src/content/copy.ts:17–25` |
| T13 | « إلى » (with surrounding spaces) | Hero narrative fragment (plain) | `src/content/copy.ts:20` | Hero narrative line under the thin divider (rendered at src/components/Hero.tsx:136–144) | Animated entrance (fade + rise, 0.5 s delay), then static | Both | Visible | Exact duplicate: `src/content/copy.ts:22` |
| T14 | بوكس بوكس | Hero narrative fragment (quoted, bold, `<q>`) | `src/content/copy.ts:21` | Hero narrative line under the thin divider (rendered at src/components/Hero.tsx:136–144) | Animated entrance (fade + rise, 0.5 s delay), then static | Both | Visible | Exact duplicate: `src/content/expressions.ts:20`; Also contained in: `src/content/copy.ts:17–25` |
| T15 | « إلى » (with surrounding spaces) | Hero narrative fragment (plain) | `src/content/copy.ts:22` | Hero narrative line under the thin divider (rendered at src/components/Hero.tsx:136–144) | Animated entrance (fade + rise, 0.5 s delay), then static | Both | Visible | Exact duplicate: `src/content/copy.ts:20` |
| T16 | مع حمادي في البوكس | Hero narrative fragment (quoted, bold, `<q>`) | `src/content/copy.ts:23` | Hero narrative line under the thin divider (rendered at src/components/Hero.tsx:136–144) | Animated entrance (fade + rise, 0.5 s delay), then static | Both | Visible | Exact duplicate: `src/content/expressions.ts:21`; Also contained in: `src/content/copy.ts:17–25` |
| T17 | . | Hero narrative fragment (closing punctuation) | `src/content/copy.ts:24` | Hero narrative line under the thin divider (rendered at src/components/Hero.tsx:136–144) | Animated entrance (fade + rise, 0.5 s delay), then static | Both | Visible | Unique |
| T18 | من كبس كبس إلى بوكس بوكس إلى مع حمادي في البوكس. | Hero narrative, full assembled sentence (dynamically joined from 7 fragments) | `src/content/copy.ts:17–25` | Hero narrative line under the thin divider (rendered at src/components/Hero.tsx:136–144) | Animated entrance (fade + rise, 0.5 s delay), then static | Both | Visible | Unique |
| T19 | حرّك الضوء | Button label (light toggle) | `src/components/MinimalNavigation.tsx:50` | Header, top left: toggle button | Interactive (aria-pressed toggle); pulsing orange dot while on; header fades in | Desktop only (fine pointer + hover, not with reduced motion) | Visible | Unique |
| T20 | الضوء يتبع المؤشر | Button tooltip (title, toggle ON state) | `src/components/MinimalNavigation.tsx:40` | Tooltip on hover of the light toggle while it is on | Interactive / dynamic (depends on toggle state) | Desktop only | Hidden until hover (tooltip) | Unique |
| T21 | الضوء يمشي وحدو | Button tooltip (title, toggle OFF state) | `src/components/MinimalNavigation.tsx:40` | Tooltip on hover of the light toggle while it is off | Interactive / dynamic (depends on toggle state) | Desktop only | Hidden until hover (tooltip) | Unique |
| T22 | صورة بالأبيض والأسود لمجموعة من الصغار والشباب التونسيين، أغلبهم يطلّوا للفوق بنظرة فيها حيرة، وطفلة مغطّسة في تليفونها؛ وأطراف الصورة تتفتّت لنقاط وبيكسلات | Image alternative text (alt of the hero artwork) | `src/content/copy.ts:8` | Hero artwork `<img alt>` (rendered at src/components/HeroArtwork.tsx:117); read by screen readers, shown if the image fails | Static | Both | Hidden (screen readers / image fallback) | Unique |
| T23 | ملصق: دادو والفضائي | Accessibility label (sticker button) | `src/components/StickerEngine.tsx:31` | Sticker button aria-label, read by screen readers while that sticker is on screen (Dado + alien sticker) | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each); not shown with reduced motion | Both | Hidden (screen readers only) | Unique |
| T24 | ملصق: المتفاجئ والفضائي | Accessibility label (sticker button) | `src/components/StickerEngine.tsx:32` | Sticker button aria-label, read by screen readers while that sticker is on screen (surprised man + alien sticker) | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each); not shown with reduced motion | Both | Hidden (screen readers only) | Unique |
| T25 | ملصق: المتأمّل | Accessibility label (sticker button) | `src/components/StickerEngine.tsx:33` | Sticker button aria-label, read by screen readers while that sticker is on screen (thinking man sticker) | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each); not shown with reduced motion | Both | Hidden (screen readers only) | Unique |
| T26 | كبس كبس | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:19` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Exact duplicate: `src/content/copy.ts:19`; Also contained in: `src/content/copy.ts:17–25` |
| T27 | بوكس بوكس | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:20` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Exact duplicate: `src/content/copy.ts:21`; Also contained in: `src/content/copy.ts:17–25` |
| T28 | مع حمادي في البوكس | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:21` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Exact duplicate: `src/content/copy.ts:23`; Also contained in: `src/content/copy.ts:17–25` |
| T29 | تونس ما تخسرش | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:22` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T30 | قطعتلي رزقي | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:23` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T31 | داعمين يفرحوا بيا | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:24` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T32 | يشطب | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:25` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T33 | لا يجوز | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:26` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T34 | لا للرذيلة | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:27` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T35 | بيسو وقلوب | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:28` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T36 | بص طراشق | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:29` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T37 | للمصداقية | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:30` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Exact duplicate: `src/components/StickerEngine.tsx:461` |
| T38 | كبارة | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:31` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T39 | ولد الدرباكة | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:32` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T40 | بعرورة | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:33` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T41 | صاحب الدراجة | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:34` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T42 | ولد سيدي بوسعيد | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:35` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T43 | فجعة | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:36` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T44 | دبابة ماقون | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:37` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T45 | زبط | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:38` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T46 | عم رزوقة | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:39` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T47 | سمير الحاج | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:40` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T48 | لوكا الحاجة | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:41` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T49 | باباكرارزي | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:42` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T50 | بوكش بوكش | Digital Echo phrase (expressionCollection array) | `src/content/expressions.ts:43` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T51 | للمصداقية | Digital Echo request (hard-coded constant) | `src/components/StickerEngine.tsx:461` | Requested as a floating echo near the thinking-man sticker (chance 0.35 per appearance), no bubble | Dynamic / animated (same echo animation), triggered by the sticker | Both | Visible when shown; aria-hidden (decorative) | Exact duplicate: `src/content/expressions.ts:30` |

## 2. Hero section text

The single screen is the hero. Order on mobile: brand → portrait → title → statement → supporting line → narrative. On desktop, the text column sits to the right of the portrait (RTL start).

| # | Exact text | Source | Behaviour |
|---|---|---|---|
| T05 | التطبيقة السوداء | `src/content/copy.ts:12` | Animated entrance (header fades in, 1 s), then static |
| T07 | التطبيقة | `src/content/copy.ts:13` | Animated entrance (slides up, 0.05 s delay, 0.9 s), then static |
| T08 | السوداء | `src/content/copy.ts:13` | Animated entrance (slides up, 0.15 s delay, 0.9 s), then static |
| T09 | مصير جيل كامل... مجهول. | `src/content/copy.ts:14` | Animated entrance (fade + rise, 0.3 s delay), then static |
| T10 | كشف واقع التيك توك التونسي | `src/content/copy.ts:15` | Animated entrance (fade + rise, 0.4 s delay), then static |
| T11 | «من » (with surrounding spaces) | `src/content/copy.ts:18` | Animated entrance (fade + rise, 0.5 s delay), then static |
| T12 | كبس كبس | `src/content/copy.ts:19` | Animated entrance (fade + rise, 0.5 s delay), then static |
| T13 | « إلى » (with surrounding spaces) | `src/content/copy.ts:20` | Animated entrance (fade + rise, 0.5 s delay), then static |
| T14 | بوكس بوكس | `src/content/copy.ts:21` | Animated entrance (fade + rise, 0.5 s delay), then static |
| T15 | « إلى » (with surrounding spaces) | `src/content/copy.ts:22` | Animated entrance (fade + rise, 0.5 s delay), then static |
| T16 | مع حمادي في البوكس | `src/content/copy.ts:23` | Animated entrance (fade + rise, 0.5 s delay), then static |
| T17 | . | `src/content/copy.ts:24` | Animated entrance (fade + rise, 0.5 s delay), then static |
| T18 | من كبس كبس إلى بوكس بوكس إلى مع حمادي في البوكس. | `src/content/copy.ts:17–25` | Animated entrance (fade + rise, 0.5 s delay), then static |

## 3. Titles, subtitles and descriptions

| # | Exact text | Source | Behaviour |
|---|---|---|---|
| T01 | التطبيقة السوداء — مصير جيل كامل... مجهول. | `index.html:8` | Static |
| T02 | التطبيقة السوداء: تجربة رقمية تونسية بين الضوء والظلام. مصير جيل كامل... مجهول. كشف واقع التيك توك التونسي. | `index.html:9` | Static |
| T03 | التطبيقة السوداء | `index.html:10` | Static |
| T04 | مصير جيل كامل... مجهول. كشف واقع التيك توك التونسي. | `index.html:11` | Static |
| T07 | التطبيقة | `src/content/copy.ts:13` | Animated entrance (slides up, 0.05 s delay, 0.9 s), then static |
| T08 | السوداء | `src/content/copy.ts:13` | Animated entrance (slides up, 0.15 s delay, 0.9 s), then static |
| T09 | مصير جيل كامل... مجهول. | `src/content/copy.ts:14` | Animated entrance (fade + rise, 0.3 s delay), then static |
| T10 | كشف واقع التيك توك التونسي | `src/content/copy.ts:15` | Animated entrance (fade + rise, 0.4 s delay), then static |

## 4. Buttons, labels and navigation text

| # | Exact text | Source | Behaviour |
|---|---|---|---|
| T05 | التطبيقة السوداء | `src/content/copy.ts:12` | Animated entrance (header fades in, 1 s), then static |
| T06 | التطبيقة السوداء: الصفحة الرئيسية | `src/components/MinimalNavigation.tsx:30` | Static |
| T19 | حرّك الضوء | `src/components/MinimalNavigation.tsx:50` | Interactive (aria-pressed toggle) |
| T20 | الضوء يتبع المؤشر | `src/components/MinimalNavigation.tsx:40` | Interactive / dynamic (depends on toggle state) |
| T21 | الضوء يمشي وحدو | `src/components/MinimalNavigation.tsx:40` | Interactive / dynamic (depends on toggle state) |
| T23 | ملصق: دادو والفضائي | `src/components/StickerEngine.tsx:31` | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each) |
| T24 | ملصق: المتفاجئ والفضائي | `src/components/StickerEngine.tsx:32` | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each) |
| T25 | ملصق: المتأمّل | `src/components/StickerEngine.tsx:33` | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each) |

## 5. Animated, rotating, floating and disappearing text

The Digital Echoes. Each phrase appears in a free composition zone, holds, then sinks into shadow or dissolves into pixels; the collection rotates so the same phrase is never on screen twice at once. Desktop shows about 8–12 at once (including hidden “deep” ones), mobile about 3–4. With reduced motion they are not shown at all. Entrance animations of the hero texts (sections 2–3) play once and are not counted here.

| # | Exact text | Source | Behaviour |
|---|---|---|---|
| T26 | كبس كبس | `src/content/expressions.ts:19` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T27 | بوكس بوكس | `src/content/expressions.ts:20` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T28 | مع حمادي في البوكس | `src/content/expressions.ts:21` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T29 | تونس ما تخسرش | `src/content/expressions.ts:22` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T30 | قطعتلي رزقي | `src/content/expressions.ts:23` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T31 | داعمين يفرحوا بيا | `src/content/expressions.ts:24` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T32 | يشطب | `src/content/expressions.ts:25` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T33 | لا يجوز | `src/content/expressions.ts:26` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T34 | لا للرذيلة | `src/content/expressions.ts:27` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T35 | بيسو وقلوب | `src/content/expressions.ts:28` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T36 | بص طراشق | `src/content/expressions.ts:29` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T37 | للمصداقية | `src/content/expressions.ts:30` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T38 | كبارة | `src/content/expressions.ts:31` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T39 | ولد الدرباكة | `src/content/expressions.ts:32` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T40 | بعرورة | `src/content/expressions.ts:33` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T41 | صاحب الدراجة | `src/content/expressions.ts:34` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T42 | ولد سيدي بوسعيد | `src/content/expressions.ts:35` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T43 | فجعة | `src/content/expressions.ts:36` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T44 | دبابة ماقون | `src/content/expressions.ts:37` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T45 | زبط | `src/content/expressions.ts:38` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T46 | عم رزوقة | `src/content/expressions.ts:39` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T47 | سمير الحاج | `src/content/expressions.ts:40` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T48 | لوكا الحاجة | `src/content/expressions.ts:41` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T49 | باباكرارزي | `src/content/expressions.ts:42` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T50 | بوكش بوكش | `src/content/expressions.ts:43` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T51 | للمصداقية | `src/components/StickerEngine.tsx:461` | Dynamic / animated (same echo animation), triggered by the sticker |

## 6. Hidden text and dynamically generated content

Also dynamic, but not repeated in this table: every Digital Echo (section 5) is generated at runtime from the collection, and “deep” echoes are hidden until the light passes over them. When an echo leaves as pixels, `PixelEnvironment.tsx` draws the same text into an off-screen canvas and turns it into particles; no new text is created.

| # | Exact text | Source | Behaviour |
|---|---|---|---|
| T01 | التطبيقة السوداء — مصير جيل كامل... مجهول. | `index.html:8` | Static |
| T02 | التطبيقة السوداء: تجربة رقمية تونسية بين الضوء والظلام. مصير جيل كامل... مجهول. كشف واقع التيك توك التونسي. | `index.html:9` | Static |
| T03 | التطبيقة السوداء | `index.html:10` | Static |
| T04 | مصير جيل كامل... مجهول. كشف واقع التيك توك التونسي. | `index.html:11` | Static |
| T06 | التطبيقة السوداء: الصفحة الرئيسية | `src/components/MinimalNavigation.tsx:30` | Static |
| T18 | من كبس كبس إلى بوكس بوكس إلى مع حمادي في البوكس. | `src/content/copy.ts:17–25` | Animated entrance (fade + rise, 0.5 s delay), then static |
| T20 | الضوء يتبع المؤشر | `src/components/MinimalNavigation.tsx:40` | Interactive / dynamic (depends on toggle state) |
| T21 | الضوء يمشي وحدو | `src/components/MinimalNavigation.tsx:40` | Interactive / dynamic (depends on toggle state) |
| T22 | صورة بالأبيض والأسود لمجموعة من الصغار والشباب التونسيين، أغلبهم يطلّوا للفوق بنظرة فيها حيرة، وطفلة مغطّسة في تليفونها؛ وأطراف الصورة تتفتّت لنقاط وبيكسلات | `src/content/copy.ts:8` | Static |
| T23 | ملصق: دادو والفضائي | `src/components/StickerEngine.tsx:31` | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each) |
| T24 | ملصق: المتفاجئ والفضائي | `src/components/StickerEngine.tsx:32` | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each) |
| T25 | ملصق: المتأمّل | `src/components/StickerEngine.tsx:33` | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each) |
| T51 | للمصداقية | `src/components/StickerEngine.tsx:461` | Dynamic / animated (same echo animation), triggered by the sticker |

## 7. Desktop- and mobile-specific text

| Text / group | Desktop | Mobile | Source |
|---|---|---|---|
| حرّك الضوء (button) and its tooltips الضوء يتبع المؤشر / الضوء يمشي وحدو | Shown on devices with a mouse (fine pointer + hover), not with reduced motion | Not shown | `src/components/MinimalNavigation.tsx:40,50`; condition in `src/components/Hero.tsx:102` |
| Digital Echoes (25 phrases + للمصداقية) | About 8–12 at once: faint ×4, medium ×4, orange ×1, deep ×3 | About 3–4 at once: faint ×1 (0 under 380 px wide), medium ×2, deep ×1; never orange | `src/config/experience.ts` (slots), `src/components/ShadowEchoes.tsx` |
| Sticker aria-labels | Up to 2 stickers at once | 1 sticker at a time | `src/components/StickerEngine.tsx:31–33` |
| All other texts (brand, title, statement, supporting line, narrative, alt, SEO) | Same text | Same text (different layout and size only) | `src/content/copy.ts`, `index.html` |

## 8. SEO titles, descriptions and metadata

| # | Element | Exact text | Source |
|---|---|---|---|
| T01 | document `<title>` | التطبيقة السوداء — مصير جيل كامل... مجهول. | `index.html:8` |
| T02 | meta description | التطبيقة السوداء: تجربة رقمية تونسية بين الضوء والظلام. مصير جيل كامل... مجهول. كشف واقع التيك توك التونسي. | `index.html:9` |
| T03 | Open Graph title | التطبيقة السوداء | `index.html:10` |
| T04 | Open Graph description | مصير جيل كامل... مجهول. كشف واقع التيك توك التونسي. | `index.html:11` |
| — | `<html lang>` / `dir` | `ar-TN` / `rtl` | `index.html:2` |
| — | `og:locale` | `ar_TN` | `index.html:13` |
| — | `og:type` | `website` | `index.html:12` |

There is no `og:image`, no Twitter card, no `robots.txt`, no sitemap and no web manifest in the repository.

## 9. Text by storage type (arrays, constants, JSON, components)

| Storage | Location | Entries |
|---|---|---|
| Array | `expressionCollection` in `src/content/expressions.ts:18–44` | 25 echo phrases (T-rows with category “Digital Echo phrase”) |
| Array (tuple) | `project.titleLines` in `src/content/copy.ts:13` | التطبيقة · السوداء |
| Array of objects | `project.narrative` in `src/content/copy.ts:17–25` | 7 fragments (3 quoted) |
| Object constant | `project` in `src/content/copy.ts:11–26` | name, headline, support |
| Object constant | `artwork.label` in `src/content/copy.ts:6–9` | alt text |
| Object constant | `ASSETS` in `src/components/StickerEngine.tsx:29–34` | 3 sticker labels (the rocket has none: it is decorative, `aria-hidden`) |
| Inline in a component | `src/components/MinimalNavigation.tsx:30,40,50` | brand aria-label suffix, 2 tooltips, button label |
| Inline in a component | `src/components/StickerEngine.tsx:461` | للمصداقية (echo request) |
| HTML | `index.html:8–11` | title, description, og:title, og:description |
| JSON | none | — |

## 10. All Arabic and Tunisian dialect words

95 unique words, each exactly as written, with how many times it occurs across all 50 entries (the assembled narrative sentence is not counted twice) and the entries it appears in. Words are listed in order of first appearance on the page and in the metadata.

| # | Word | Occurrences | Entries |
|---|---|---|---|
| 1 | التطبيقة | 6 | T01, T02, T03, T05, T06, T07 |
| 2 | السوداء | 6 | T01, T02, T03, T05, T06, T08 |
| 3 | مصير | 4 | T01, T02, T04, T09 |
| 4 | جيل | 4 | T01, T02, T04, T09 |
| 5 | كامل | 4 | T01, T02, T04, T09 |
| 6 | مجهول | 4 | T01, T02, T04, T09 |
| 7 | تجربة | 1 | T02 |
| 8 | رقمية | 1 | T02 |
| 9 | تونسية | 1 | T02 |
| 10 | بين | 1 | T02 |
| 11 | الضوء | 4 | T02, T19, T20, T21 |
| 12 | والظلام | 1 | T02 |
| 13 | كشف | 3 | T02, T04, T10 |
| 14 | واقع | 3 | T02, T04, T10 |
| 15 | التيك | 3 | T02, T04, T10 |
| 16 | توك | 3 | T02, T04, T10 |
| 17 | التونسي | 3 | T02, T04, T10 |
| 18 | الصفحة | 1 | T06 |
| 19 | الرئيسية | 1 | T06 |
| 20 | من | 2 | T11, T22 |
| 21 | كبس | 4 | T12, T26 |
| 22 | إلى | 2 | T13, T15 |
| 23 | بوكس | 4 | T14, T27 |
| 24 | مع | 2 | T16, T28 |
| 25 | حمادي | 2 | T16, T28 |
| 26 | في | 3 | T16, T22, T28 |
| 27 | البوكس | 2 | T16, T28 |
| 28 | حرّك | 1 | T19 |
| 29 | يتبع | 1 | T20 |
| 30 | المؤشر | 1 | T20 |
| 31 | يمشي | 1 | T21 |
| 32 | وحدو | 1 | T21 |
| 33 | صورة | 1 | T22 |
| 34 | بالأبيض | 1 | T22 |
| 35 | والأسود | 1 | T22 |
| 36 | لمجموعة | 1 | T22 |
| 37 | الصغار | 1 | T22 |
| 38 | والشباب | 1 | T22 |
| 39 | التونسيين | 1 | T22 |
| 40 | أغلبهم | 1 | T22 |
| 41 | يطلّوا | 1 | T22 |
| 42 | للفوق | 1 | T22 |
| 43 | بنظرة | 1 | T22 |
| 44 | فيها | 1 | T22 |
| 45 | حيرة | 1 | T22 |
| 46 | وطفلة | 1 | T22 |
| 47 | مغطّسة | 1 | T22 |
| 48 | تليفونها | 1 | T22 |
| 49 | وأطراف | 1 | T22 |
| 50 | الصورة | 1 | T22 |
| 51 | تتفتّت | 1 | T22 |
| 52 | لنقاط | 1 | T22 |
| 53 | وبيكسلات | 1 | T22 |
| 54 | ملصق | 3 | T23, T24, T25 |
| 55 | دادو | 1 | T23 |
| 56 | والفضائي | 2 | T23, T24 |
| 57 | المتفاجئ | 1 | T24 |
| 58 | المتأمّل | 1 | T25 |
| 59 | تونس | 1 | T29 |
| 60 | ما | 1 | T29 |
| 61 | تخسرش | 1 | T29 |
| 62 | قطعتلي | 1 | T30 |
| 63 | رزقي | 1 | T30 |
| 64 | داعمين | 1 | T31 |
| 65 | يفرحوا | 1 | T31 |
| 66 | بيا | 1 | T31 |
| 67 | يشطب | 1 | T32 |
| 68 | لا | 2 | T33, T34 |
| 69 | يجوز | 1 | T33 |
| 70 | للرذيلة | 1 | T34 |
| 71 | بيسو | 1 | T35 |
| 72 | وقلوب | 1 | T35 |
| 73 | بص | 1 | T36 |
| 74 | طراشق | 1 | T36 |
| 75 | للمصداقية | 2 | T37, T51 |
| 76 | كبارة | 1 | T38 |
| 77 | ولد | 2 | T39, T42 |
| 78 | الدرباكة | 1 | T39 |
| 79 | بعرورة | 1 | T40 |
| 80 | صاحب | 1 | T41 |
| 81 | الدراجة | 1 | T41 |
| 82 | سيدي | 1 | T42 |
| 83 | بوسعيد | 1 | T42 |
| 84 | فجعة | 1 | T43 |
| 85 | دبابة | 1 | T44 |
| 86 | ماقون | 1 | T44 |
| 87 | زبط | 1 | T45 |
| 88 | عم | 1 | T46 |
| 89 | رزوقة | 1 | T46 |
| 90 | سمير | 1 | T47 |
| 91 | الحاج | 1 | T47 |
| 92 | لوكا | 1 | T48 |
| 93 | الحاجة | 1 | T48 |
| 94 | باباكرارزي | 1 | T49 |
| 95 | بوكش | 2 | T50 |

## 11. All phrases, expressions and sentences

33 unique phrases (two or more words), exactly as written:

| # | Phrase | Words | Entries |
|---|---|---|---|
| 1 | التطبيقة السوداء — مصير جيل كامل... مجهول. | 6 | T01 |
| 2 | التطبيقة السوداء: تجربة رقمية تونسية بين الضوء والظلام. مصير جيل كامل... مجهول. كشف واقع التيك توك التونسي. | 17 | T02 |
| 3 | التطبيقة السوداء | 2 | T03, T05 |
| 4 | مصير جيل كامل... مجهول. كشف واقع التيك توك التونسي. | 9 | T04 |
| 5 | التطبيقة السوداء: الصفحة الرئيسية | 4 | T06 |
| 6 | مصير جيل كامل... مجهول. | 4 | T09 |
| 7 | كشف واقع التيك توك التونسي | 5 | T10 |
| 8 | كبس كبس | 2 | T12, T26 |
| 9 | بوكس بوكس | 2 | T14, T27 |
| 10 | مع حمادي في البوكس | 4 | T16, T28 |
| 11 | من كبس كبس إلى بوكس بوكس إلى مع حمادي في البوكس. | 11 | T18 |
| 12 | حرّك الضوء | 2 | T19 |
| 13 | الضوء يتبع المؤشر | 3 | T20 |
| 14 | الضوء يمشي وحدو | 3 | T21 |
| 15 | صورة بالأبيض والأسود لمجموعة من الصغار والشباب التونسيين، أغلبهم يطلّوا للفوق بنظرة فيها حيرة، وطفلة مغطّسة في تليفونها؛ وأطراف الصورة تتفتّت لنقاط وبيكسلات | 23 | T22 |
| 16 | ملصق: دادو والفضائي | 3 | T23 |
| 17 | ملصق: المتفاجئ والفضائي | 3 | T24 |
| 18 | ملصق: المتأمّل | 2 | T25 |
| 19 | تونس ما تخسرش | 3 | T29 |
| 20 | قطعتلي رزقي | 2 | T30 |
| 21 | داعمين يفرحوا بيا | 3 | T31 |
| 22 | لا يجوز | 2 | T33 |
| 23 | لا للرذيلة | 2 | T34 |
| 24 | بيسو وقلوب | 2 | T35 |
| 25 | بص طراشق | 2 | T36 |
| 26 | ولد الدرباكة | 2 | T39 |
| 27 | صاحب الدراجة | 2 | T41 |
| 28 | ولد سيدي بوسعيد | 3 | T42 |
| 29 | دبابة ماقون | 2 | T44 |
| 30 | عم رزوقة | 2 | T46 |
| 31 | سمير الحاج | 2 | T47 |
| 32 | لوكا الحاجة | 2 | T48 |
| 33 | بوكش بوكش | 2 | T50 |

Single-word texts (11): التطبيقة · السوداء · من · إلى · يشطب · للمصداقية · كبارة · بعرورة · فجعة · زبط · باباكرارزي

## 12. Duplicate texts

### 12.1 Exact duplicates (the same text in more than one entry)

| Text | Count | Entries and sources |
|---|---|---|
| التطبيقة السوداء | 2 | T03 `index.html:10`; T05 `src/content/copy.ts:12` |
| كبس كبس | 2 | T12 `src/content/copy.ts:19`; T26 `src/content/expressions.ts:19` |
| إلى | 2 | T13 `src/content/copy.ts:20`; T15 `src/content/copy.ts:22` |
| بوكس بوكس | 2 | T14 `src/content/copy.ts:21`; T27 `src/content/expressions.ts:20` |
| مع حمادي في البوكس | 2 | T16 `src/content/copy.ts:23`; T28 `src/content/expressions.ts:21` |
| للمصداقية | 2 | T37 `src/content/expressions.ts:30`; T51 `src/components/StickerEngine.tsx:461` |

### 12.2 Texts repeated inside longer texts

| Text | Also appears inside |
|---|---|
| التطبيقة السوداء | T01, T02, T06 |
| مصير جيل كامل... مجهول. كشف واقع التيك توك التونسي. | T02 |
| التطبيقة | T01, T02, T03, T05, T06 |
| السوداء | T01, T02, T03, T05, T06 |
| مصير جيل كامل... مجهول. | T01, T02, T04 |
| كشف واقع التيك توك التونسي | T02, T04 |
| كبس كبس | T18 |
| بوكس بوكس | T18 |
| مع حمادي في البوكس | T18 |

Notes:
- `كبس كبس`, `بوكس بوكس` and `مع حمادي في البوكس` are both quoted in the static hero narrative and part of the floating Digital Echoes, so they can be on screen twice at the same moment (once static, once floating).
- `للمصداقية` is in the echo collection and is also requested by the thinking-man sticker. The echo system never shows it twice at once.
- The brand `التطبيقة السوداء` is defined once (`project.name`) and reused by the header and its aria-label. The SEO tags in `index.html` repeat it as separate literal text, as do the hero title lines (split across two lines).
- `مصير جيل كامل... مجهول.` and `كشف واقع التيك توك التونسي` are each written separately in the hero and in the SEO metadata. A change in one place does not update the other.
- The collection code de-duplicates echo phrases automatically (`expressionEntries`); there are currently no duplicate entries inside `expressionCollection`.

## 13. Arabic text outside the website (not rendered)

Listed for completeness. These occurrences are in comments, documentation or build metadata and never appear on the website.

| Text | Source | Kind |
|---|---|---|
| كبس كبس | `src/content/expressions.ts:11` | Code comment (example of the object syntax) |
| للمصداقية | `src/components/ShadowEchoes.tsx:298` | Code comment |
| ما وراء الشاشة | `src/components/ShadowLighting.tsx:8` | Code comment (internal name of the reveal effect) |
| حرّك الضوء | `src/components/ShadowLighting.tsx:28` | Code comment |
| للمصداقية | `src/components/StickerEngine.tsx:17` | Code comment |
| للمصداقية | `src/config/experience.ts:40` | Code comment (setting description) |
| التطبيقة السوداء | `README.md:1` | Documentation heading |
| للمصداقية | `README.md:41` | Documentation |
| حرّك الضوء | `README.md:42` | Documentation |
| التطبيقة السوداء | `Dockerfile:1` | Dockerfile comment |
| التطبيقة السوداء | `Dockerfile:37` | Container image label (org.opencontainers.image.description), not on the website |

## 14. Consolidated list without duplicates

Every unique website text, once (44 texts), in page order: metadata, header, hero, controls, accessibility text, then the Digital Echoes.

1. التطبيقة السوداء — مصير جيل كامل... مجهول.
2. التطبيقة السوداء: تجربة رقمية تونسية بين الضوء والظلام. مصير جيل كامل... مجهول. كشف واقع التيك توك التونسي.
3. التطبيقة السوداء
4. مصير جيل كامل... مجهول. كشف واقع التيك توك التونسي.
5. التطبيقة السوداء: الصفحة الرئيسية
6. التطبيقة
7. السوداء
8. مصير جيل كامل... مجهول.
9. كشف واقع التيك توك التونسي
10. من
11. كبس كبس
12. إلى
13. بوكس بوكس
14. مع حمادي في البوكس
15. من كبس كبس إلى بوكس بوكس إلى مع حمادي في البوكس.
16. حرّك الضوء
17. الضوء يتبع المؤشر
18. الضوء يمشي وحدو
19. صورة بالأبيض والأسود لمجموعة من الصغار والشباب التونسيين، أغلبهم يطلّوا للفوق بنظرة فيها حيرة، وطفلة مغطّسة في تليفونها؛ وأطراف الصورة تتفتّت لنقاط وبيكسلات
20. ملصق: دادو والفضائي
21. ملصق: المتفاجئ والفضائي
22. ملصق: المتأمّل
23. تونس ما تخسرش
24. قطعتلي رزقي
25. داعمين يفرحوا بيا
26. يشطب
27. لا يجوز
28. لا للرذيلة
29. بيسو وقلوب
30. بص طراشق
31. للمصداقية
32. كبارة
33. ولد الدرباكة
34. بعرورة
35. صاحب الدراجة
36. ولد سيدي بوسعيد
37. فجعة
38. دبابة ماقون
39. زبط
40. عم رزوقة
41. سمير الحاج
42. لوكا الحاجة
43. باباكرارزي
44. بوكش بوكش

### Consolidated word list

All 95 unique words, once each, in order of first appearance:

التطبيقة · السوداء · مصير · جيل · كامل · مجهول · تجربة · رقمية · تونسية · بين · الضوء · والظلام · كشف · واقع · التيك · توك · التونسي · الصفحة · الرئيسية · من · كبس · إلى · بوكس · مع · حمادي · في · البوكس · حرّك · يتبع · المؤشر · يمشي · وحدو · صورة · بالأبيض · والأسود · لمجموعة · الصغار · والشباب · التونسيين · أغلبهم · يطلّوا · للفوق · بنظرة · فيها · حيرة · وطفلة · مغطّسة · تليفونها · وأطراف · الصورة · تتفتّت · لنقاط · وبيكسلات · ملصق · دادو · والفضائي · المتفاجئ · المتأمّل · تونس · ما · تخسرش · قطعتلي · رزقي · داعمين · يفرحوا · بيا · يشطب · لا · يجوز · للرذيلة · بيسو · وقلوب · بص · طراشق · للمصداقية · كبارة · ولد · الدرباكة · بعرورة · صاحب · الدراجة · سيدي · بوسعيد · فجعة · دبابة · ماقون · زبط · عم · رزوقة · سمير · الحاج · لوكا · الحاجة · باباكرارزي · بوكش
