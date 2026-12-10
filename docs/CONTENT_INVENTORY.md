# Dado404 (التطبيقة السوداء): Content Inventory

Complete inventory of all website text, generated from `src/content/content.json` (the single source of truth) on branch `json-content`, based on commit `ec81283`. Generated 2026-12-10.

All text is reproduced exactly as it is in the source: Tunisian dialect, Arabic spelling, diacritics (shadda), punctuation (`...`, `،`, `؛`, `:`, `—`) and spacing are preserved. Nothing has been translated, corrected or rewritten.

## Scope and method

- **Single source:** since the JSON content refactor, every website text is defined in `src/content/content.json`. Line numbers below point into that file, and each entry also gives its JSON key.
- **Verified:** a full search for Arabic characters over the whole repository (excluding `node_modules/`, `dist/`, `docs/`) finds website text only in `content.json`; the remaining matches are code comments, documentation and the Docker image label (section 13). The rendered page and `dist/index.html` were checked in a browser against the JSON.
- **No text in images:** `public/favicon.svg` is a pixel mark without text; the sticker images and the hero artwork are images (the «23» drawn on the rocket and the shirt is artwork, not website text).
- **No English UI text:** the page has no visible Latin-script copy.

## Content changes in this version

| Key | Before | Now |
|---|---|---|
| `meta.title` | التطبيقة السوداء — مصير جيل كامل... مجهول. | التطبيقة السوداء — ما وراء الشاشة |
| `meta.description` | التطبيقة السوداء: تجربة رقمية تونسية بين الضوء والظلام. مصير جيل كامل... مجهول. كشف واقع التيك توك التونسي. | التطبيقة السوداء، تجربة رقمية ساخرة تستكشف عالم التيك توك التونسي وتناقضاته، بين العبث والواقع. |
| `meta.openGraph.title` | التطبيقة السوداء | التطبيقة السوداء — ما وراء الشاشة (same as the title) |
| `meta.openGraph.description` | مصير جيل كامل... مجهول. كشف واقع التيك توك التونسي. | same as the new description |
| `hero.support` | كشف واقع التيك توك التونسي | هذا الموقع برعاية بص طراشق و تحت حماية إدارة الطراشق شخصيا |
| `hero.narrative` | من كبس كبس إلى بوكس بوكس إلى مع حمادي في البوكس. | من كبس كبس إلى مع حمادي في البوكس. |
| `echoes` | 25 phrases incl. بوكس بوكس and بوكش بوكش | بوكس بوكس replaced by بوكش بوكش, the duplicate removed: 24 phrases |
| new `og:site_name` | — | التطبيقة السوداء (from `brand.name`) |
| new `footer.platform` | — | منصة المعشعش و طراشق و سطل |
| new `footer.signature` | — | يشطب، لا يجوز. |
| new `footer.domain` | — | DADO404.COM |

Unchanged: hero title (التطبيقة / السوداء), headline (مصير جيل كامل... مجهول.), brand, navigation, sticker labels, alt text and all other echoes.

## Where text is defined

| File | Role |
|---|---|
| `src/content/content.json` | **All website text** (edit this) |
| `src/content/content.schema.json` | Editor autocompletion and inline errors |
| `src/content/schema.ts` | Types and validation (used by the app, the build and `npm run content:check`) |
| `src/content/index.ts` | Typed access for the components; fills `{brand}`; normalises the echoes |
| `src/content/seo.ts` + `vite.config.ts` | Write title, description and Open Graph tags into `dist/index.html` at build time |
| `index.html` | Placeholders only (`%CONTENT_LANG%`, `%CONTENT_DIR%`, `<!-- %CONTENT_HEAD% -->`) |
| Components (`Hero`, `MinimalNavigation`, `HeroArtwork`, `ShadowEchoes`, `StickerEngine`, `PixelEnvironment`) | Render the JSON text; define none of their own |

## Summary

| Measure | Count |
|---|---|
| Text entries (each place a text is defined and used by the website) | **50** |
| ↳ plus 1 assembled sentence (the narrative, joined at runtime from 5 fragments) | 51 rows in the master table |
| Unique texts (exact, ignoring surrounding spaces; Arabic only) | **44** |
| Unique phrases (unique texts of two or more words) | **33** |
| Unique single-word texts | 11 |
| Unique words | **110** |
| Total word occurrences across all entries | 164 |
| Texts duplicated exactly (appear in more than one entry) | 5 |
| Non-rendered mentions (comments, documentation, container label) | 4 |

Counting rules: a **word** is a whitespace-separated token containing Arabic letters, with surrounding punctuation (`. … ، ؛ : — « »`) removed for counting only. Spelling, diacritics and the attached letters (و، ل، ب، ال) are left exactly as written, so `الضوء` and `ضوء` would count as different words. A **phrase** is a unique text with at least two words. The standalone `.` of the narrative is counted as an entry but not as a text or word.

### Entries by category

| Category | Entries |
|---|---|
| SEO titles, descriptions and metadata | 4 |
| Navigation (brand link) | 1 |
| Hidden accessibility text (aria-label, alt) | 5 |
| Hero section (title, subtitle, description, narrative) | 9 |
| Buttons and tooltips | 3 |
| Animated / floating / disappearing text (Digital Echoes) | 25 |
| Footer | 3 |

## 1. Master table: every text entry

Legend for **Behaviour**: *Static* never changes after load (an entrance animation may play once). *Animated* moves, appears or disappears continuously. *Interactive* responds to the user. *Dynamic* is generated or shown at runtime.

| # | Exact original text | Category | Source (JSON key) | Where it appears | Behaviour | Device | Visibility | Duplicated elsewhere? |
|---|---|---|---|---|---|---|---|---|
| T01 | التطبيقة السوداء — ما وراء الشاشة | SEO: document `<title>` | `src/content/content.json:6`<br>`meta.title` | Browser tab, bookmarks, search results (written into dist/index.html at build time) | Static (generated at build) | Both | Not on page (metadata) | Exact duplicate: `src/content/content.json:9` |
| T02 | التطبيقة السوداء، تجربة رقمية ساخرة تستكشف عالم التيك توك التونسي وتناقضاته، بين العبث والواقع. | SEO: meta description | `src/content/content.json:7`<br>`meta.description` | Search result snippet (written into dist/index.html at build time) | Static (generated at build) | Both | Not on page (metadata) | Exact duplicate: `src/content/content.json:10` |
| T03 | التطبيقة السوداء — ما وراء الشاشة | SEO: Open Graph title | `src/content/content.json:9`<br>`meta.openGraph.title` | Link previews (social / messaging) | Static (generated at build) | Both | Not on page (metadata) | Exact duplicate: `src/content/content.json:6` |
| T04 | التطبيقة السوداء، تجربة رقمية ساخرة تستكشف عالم التيك توك التونسي وتناقضاته، بين العبث والواقع. | SEO: Open Graph description | `src/content/content.json:10`<br>`meta.openGraph.description` | Link previews (social / messaging) | Static (generated at build) | Both | Not on page (metadata) | Exact duplicate: `src/content/content.json:7` |
| T05 | التطبيقة السوداء | Brand / navigation (header link text); also og:site_name | `src/content/content.json:16`<br>`brand.name` | Header, top right: brand link next to the pixel mark (src/components/MinimalNavigation.tsx); og:site_name in dist/index.html | Animated entrance (header fades in, 1 s), then static; link (interactive) | Both | Visible | Also contained in: `src/content/content.json:6`, `src/content/content.json:7`, `src/content/content.json:9`, `src/content/content.json:10`, `src/content/content.json:17` |
| T06 | التطبيقة السوداء: الصفحة الرئيسية | Accessibility label (brand link aria-label), template "{brand}: الصفحة الرئيسية" | `src/content/content.json:17`<br>`brand.homeLinkLabel` | Read by screen readers for the header brand link; {brand} is filled with brand.name | Static; on an interactive link | Both | Hidden (screen readers only) | Unique |
| T07 | التطبيقة | Hero title, line 1 (h1) | `src/content/content.json:20`<br>`hero.titleLines[0]` | Hero title, line 1, warm white (src/components/Hero.tsx) | Animated entrance (slides up, 0.05 s delay, 0.9 s), then static | Both | Visible | Also contained in: `src/content/content.json:6`, `src/content/content.json:7`, `src/content/content.json:9`, `src/content/content.json:10`, `src/content/content.json:16`, `src/content/content.json:17` |
| T08 | السوداء | Hero title, line 2 (h1) | `src/content/content.json:20`<br>`hero.titleLines[1]` | Hero title, line 2, orange (src/components/Hero.tsx) | Animated entrance (slides up, 0.15 s delay, 0.9 s), then static | Both | Visible | Also contained in: `src/content/content.json:6`, `src/content/content.json:7`, `src/content/content.json:9`, `src/content/content.json:10`, `src/content/content.json:16`, `src/content/content.json:17` |
| T09 | مصير جيل كامل... مجهول. | Hero subtitle / statement | `src/content/content.json:21`<br>`hero.headline` | Under the title, after the small orange line | Animated entrance (fade + rise, 0.3 s delay), then static | Both | Visible | Unique |
| T10 | هذا الموقع برعاية بص طراشق و تحت حماية إدارة الطراشق شخصيا | Hero supporting line / description | `src/content/content.json:22`<br>`hero.support` | Under the statement; wraps over two lines on narrow screens | Animated entrance (fade + rise, 0.4 s delay), then static | Both | Visible | Unique |
| T11 | «من » (with surrounding spaces) | Hero narrative fragment (plain) | `src/content/content.json:24`<br>`hero.narrative[0]` | Hero narrative line under the thin divider (src/components/Hero.tsx) | Animated entrance (fade + rise, 0.5 s delay), then static | Both | Visible | Unique |
| T12 | كبس كبس | Hero narrative fragment (highlighted: bold, `<q>`) | `src/content/content.json:25`<br>`hero.narrative[1]` | Hero narrative line under the thin divider (src/components/Hero.tsx) | Animated entrance (fade + rise, 0.5 s delay), then static | Both | Visible | Exact duplicate: `src/content/content.json:53`; Also contained in: `src/content/content.json:24–28` |
| T13 | « إلى » (with surrounding spaces) | Hero narrative fragment (plain) | `src/content/content.json:26`<br>`hero.narrative[2]` | Hero narrative line under the thin divider (src/components/Hero.tsx) | Animated entrance (fade + rise, 0.5 s delay), then static | Both | Visible | Unique |
| T14 | مع حمادي في البوكس | Hero narrative fragment (highlighted: bold, `<q>`) | `src/content/content.json:27`<br>`hero.narrative[3]` | Hero narrative line under the thin divider (src/components/Hero.tsx) | Animated entrance (fade + rise, 0.5 s delay), then static | Both | Visible | Exact duplicate: `src/content/content.json:55`; Also contained in: `src/content/content.json:24–28` |
| T15 | . | Hero narrative fragment (plain) | `src/content/content.json:28`<br>`hero.narrative[4]` | Hero narrative line under the thin divider (src/components/Hero.tsx) | Animated entrance (fade + rise, 0.5 s delay), then static | Both | Visible | Unique |
| T16 | من كبس كبس إلى مع حمادي في البوكس. | Hero narrative, full assembled sentence (joined at runtime from the fragments) | `src/content/content.json:24–28`<br>`hero.narrative` | Hero narrative line under the thin divider (src/components/Hero.tsx) | Animated entrance (fade + rise, 0.5 s delay), then static | Both | Visible | Unique |
| T17 | صورة بالأبيض والأسود لمجموعة من الصغار والشباب التونسيين، أغلبهم يطلّوا للفوق بنظرة فيها حيرة، وطفلة مغطّسة في تليفونها؛ وأطراف الصورة تتفتّت لنقاط وبيكسلات | Image alternative text (alt of the hero artwork) | `src/content/content.json:30`<br>`hero.artworkAlt` | Hero artwork `<img alt>` (src/components/HeroArtwork.tsx); read by screen readers, shown if the image fails | Static | Both | Hidden (screen readers / image fallback) | Unique |
| T18 | حرّك الضوء | Button label (light toggle) | `src/content/content.json:34`<br>`navigation.lightToggle.label` | Header, top left: toggle button | Interactive (aria-pressed toggle); pulsing orange dot while on; header fades in | Desktop only (fine pointer + hover, not with reduced motion) | Visible | Unique |
| T19 | الضوء يتبع المؤشر | Button tooltip (title, toggle ON state) | `src/content/content.json:35`<br>`navigation.lightToggle.tooltipOn` | Tooltip on hover of the light toggle while it is on | Interactive / dynamic (depends on toggle state) | Desktop only | Hidden until hover (tooltip) | Unique |
| T20 | الضوء يمشي وحدو | Button tooltip (title, toggle OFF state) | `src/content/content.json:36`<br>`navigation.lightToggle.tooltipOff` | Tooltip on hover of the light toggle while it is off | Interactive / dynamic (depends on toggle state) | Desktop only | Hidden until hover (tooltip) | Unique |
| T21 | ملصق: دادو والفضائي | Accessibility label (sticker button) | `src/content/content.json:41`<br>`stickers.labels.dadoAlien` | Sticker button aria-label, read by screen readers while that sticker is on screen (Dado + alien sticker) | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each); not shown with reduced motion | Both | Hidden (screen readers only) | Unique |
| T22 | ملصق: المتفاجئ والفضائي | Accessibility label (sticker button) | `src/content/content.json:42`<br>`stickers.labels.manAlien` | Sticker button aria-label, read by screen readers while that sticker is on screen (surprised man + alien sticker) | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each); not shown with reduced motion | Both | Hidden (screen readers only) | Unique |
| T23 | ملصق: المتأمّل | Accessibility label (sticker button) | `src/content/content.json:43`<br>`stickers.labels.manThinking` | Sticker button aria-label, read by screen readers while that sticker is on screen (thinking man sticker) | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each); not shown with reduced motion | Both | Hidden (screen readers only) | Unique |
| T24 | للمصداقية | Sticker-triggered Digital Echo | `src/content/content.json:45`<br>`stickers.thinkingEcho` | Requested as a floating echo near the thinking-man sticker (chance 0.35 per appearance), no bubble | Dynamic / animated (same echo animation), triggered by the sticker | Both | Visible when shown; aria-hidden (decorative) | Exact duplicate: `src/content/content.json:64` |
| T25 | منصة المعشعش و طراشق و سطل | Footer: platform text | `src/content/content.json:48`<br>`footer.platform` | Footer, bottom right (RTL start), muted (src/components/MinimalFooter.tsx) | Animated entrance (fades in, 1 s, 0.6 s delay), then static | Both | Visible | Unique |
| T26 | يشطب، لا يجوز. | Footer: satirical signature (subtle orange) | `src/content/content.json:49`<br>`footer.signature` | Footer, bottom right, after the platform text | Animated entrance (fades in, 1 s, 0.6 s delay), then static | Both | Visible | Unique |
| T27 | DADO404.COM | Footer: domain (left to right) | `src/content/content.json:50`<br>`footer.domain` | Footer, bottom left (RTL end), spaced capitals; wraps to its own line under 390 px | Animated entrance (fades in, 1 s, 0.6 s delay), then static | Both | Visible | Unique |
| T28 | كبس كبس | Digital Echo phrase (echoes list) | `src/content/content.json:53`<br>`echoes[0]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Exact duplicate: `src/content/content.json:25`; Also contained in: `src/content/content.json:24–28` |
| T29 | بوكش بوكش | Digital Echo phrase (echoes list) | `src/content/content.json:54`<br>`echoes[1]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T30 | مع حمادي في البوكس | Digital Echo phrase (echoes list) | `src/content/content.json:55`<br>`echoes[2]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Exact duplicate: `src/content/content.json:27`; Also contained in: `src/content/content.json:24–28` |
| T31 | تونس ما تخسرش | Digital Echo phrase (echoes list) | `src/content/content.json:56`<br>`echoes[3]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T32 | قطعتلي رزقي | Digital Echo phrase (echoes list) | `src/content/content.json:57`<br>`echoes[4]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T33 | داعمين يفرحوا بيا | Digital Echo phrase (echoes list) | `src/content/content.json:58`<br>`echoes[5]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T34 | يشطب | Digital Echo phrase (echoes list) | `src/content/content.json:59`<br>`echoes[6]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Also contained in: `src/content/content.json:49` |
| T35 | لا يجوز | Digital Echo phrase (echoes list) | `src/content/content.json:60`<br>`echoes[7]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Also contained in: `src/content/content.json:49` |
| T36 | لا للرذيلة | Digital Echo phrase (echoes list) | `src/content/content.json:61`<br>`echoes[8]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T37 | بيسو وقلوب | Digital Echo phrase (echoes list) | `src/content/content.json:62`<br>`echoes[9]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T38 | بص طراشق | Digital Echo phrase (echoes list) | `src/content/content.json:63`<br>`echoes[10]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Also contained in: `src/content/content.json:22` |
| T39 | للمصداقية | Digital Echo phrase (echoes list) | `src/content/content.json:64`<br>`echoes[11]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Exact duplicate: `src/content/content.json:45` |
| T40 | كبارة | Digital Echo phrase (echoes list) | `src/content/content.json:65`<br>`echoes[12]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T41 | ولد الدرباكة | Digital Echo phrase (echoes list) | `src/content/content.json:66`<br>`echoes[13]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T42 | بعرورة | Digital Echo phrase (echoes list) | `src/content/content.json:67`<br>`echoes[14]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T43 | صاحب الدراجة | Digital Echo phrase (echoes list) | `src/content/content.json:68`<br>`echoes[15]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T44 | ولد سيدي بوسعيد | Digital Echo phrase (echoes list) | `src/content/content.json:69`<br>`echoes[16]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T45 | فجعة | Digital Echo phrase (echoes list) | `src/content/content.json:70`<br>`echoes[17]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T46 | دبابة ماقون | Digital Echo phrase (echoes list) | `src/content/content.json:71`<br>`echoes[18]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T47 | زبط | Digital Echo phrase (echoes list) | `src/content/content.json:72`<br>`echoes[19]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T48 | عم رزوقة | Digital Echo phrase (echoes list) | `src/content/content.json:73`<br>`echoes[20]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T49 | سمير الحاج | Digital Echo phrase (echoes list) | `src/content/content.json:74`<br>`echoes[21]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T50 | لوكا الحاجة | Digital Echo phrase (echoes list) | `src/content/content.json:75`<br>`echoes[22]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |
| T51 | باباكرارزي | Digital Echo phrase (echoes list) | `src/content/content.json:76`<br>`echoes[23]` | Digital Echoes: floating phrase in the composition zones around the portrait and text (desktop: above the group, gutter, left edge, dark centre, above the title, below the text, floor; mobile: transition band, portrait edges, below the narrative) | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels; rotates through the collection every 3–6 s per slot; may be faint (large grey), medium (grey/white), ember (orange, desktop only) or deep (hidden until the light reveals it) | Both (desktop shows more at once; orange variant desktop only) | Visible when shown; aria-hidden (decorative) | Unique |

## 2. Hero section text

The single screen is the hero. Order on mobile: brand → portrait → title → statement → supporting line → narrative. On desktop, the text column sits to the right of the portrait (RTL start).

| # | Exact text | Source | Behaviour |
|---|---|---|---|
| T05 | التطبيقة السوداء | `src/content/content.json:16` | Animated entrance (header fades in, 1 s), then static |
| T07 | التطبيقة | `src/content/content.json:20` | Animated entrance (slides up, 0.05 s delay, 0.9 s), then static |
| T08 | السوداء | `src/content/content.json:20` | Animated entrance (slides up, 0.15 s delay, 0.9 s), then static |
| T09 | مصير جيل كامل... مجهول. | `src/content/content.json:21` | Animated entrance (fade + rise, 0.3 s delay), then static |
| T10 | هذا الموقع برعاية بص طراشق و تحت حماية إدارة الطراشق شخصيا | `src/content/content.json:22` | Animated entrance (fade + rise, 0.4 s delay), then static |
| T11 | «من » (with surrounding spaces) | `src/content/content.json:24` | Animated entrance (fade + rise, 0.5 s delay), then static |
| T12 | كبس كبس | `src/content/content.json:25` | Animated entrance (fade + rise, 0.5 s delay), then static |
| T13 | « إلى » (with surrounding spaces) | `src/content/content.json:26` | Animated entrance (fade + rise, 0.5 s delay), then static |
| T14 | مع حمادي في البوكس | `src/content/content.json:27` | Animated entrance (fade + rise, 0.5 s delay), then static |
| T15 | . | `src/content/content.json:28` | Animated entrance (fade + rise, 0.5 s delay), then static |
| T16 | من كبس كبس إلى مع حمادي في البوكس. | `src/content/content.json:24–28` | Animated entrance (fade + rise, 0.5 s delay), then static |

## 3. Titles, subtitles and descriptions

| # | Exact text | Source | Behaviour |
|---|---|---|---|
| T01 | التطبيقة السوداء — ما وراء الشاشة | `src/content/content.json:6` | Static (generated at build) |
| T02 | التطبيقة السوداء، تجربة رقمية ساخرة تستكشف عالم التيك توك التونسي وتناقضاته، بين العبث والواقع. | `src/content/content.json:7` | Static (generated at build) |
| T03 | التطبيقة السوداء — ما وراء الشاشة | `src/content/content.json:9` | Static (generated at build) |
| T04 | التطبيقة السوداء، تجربة رقمية ساخرة تستكشف عالم التيك توك التونسي وتناقضاته، بين العبث والواقع. | `src/content/content.json:10` | Static (generated at build) |
| T07 | التطبيقة | `src/content/content.json:20` | Animated entrance (slides up, 0.05 s delay, 0.9 s), then static |
| T08 | السوداء | `src/content/content.json:20` | Animated entrance (slides up, 0.15 s delay, 0.9 s), then static |
| T09 | مصير جيل كامل... مجهول. | `src/content/content.json:21` | Animated entrance (fade + rise, 0.3 s delay), then static |
| T10 | هذا الموقع برعاية بص طراشق و تحت حماية إدارة الطراشق شخصيا | `src/content/content.json:22` | Animated entrance (fade + rise, 0.4 s delay), then static |

## 4. Buttons, labels, navigation and footer text

| # | Exact text | Source | Behaviour |
|---|---|---|---|
| T05 | التطبيقة السوداء | `src/content/content.json:16` | Animated entrance (header fades in, 1 s), then static |
| T06 | التطبيقة السوداء: الصفحة الرئيسية | `src/content/content.json:17` | Static |
| T18 | حرّك الضوء | `src/content/content.json:34` | Interactive (aria-pressed toggle) |
| T19 | الضوء يتبع المؤشر | `src/content/content.json:35` | Interactive / dynamic (depends on toggle state) |
| T20 | الضوء يمشي وحدو | `src/content/content.json:36` | Interactive / dynamic (depends on toggle state) |
| T21 | ملصق: دادو والفضائي | `src/content/content.json:41` | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each) |
| T22 | ملصق: المتفاجئ والفضائي | `src/content/content.json:42` | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each) |
| T23 | ملصق: المتأمّل | `src/content/content.json:43` | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each) |
| T25 | منصة المعشعش و طراشق و سطل | `src/content/content.json:48` | Animated entrance (fades in, 1 s, 0.6 s delay), then static |
| T26 | يشطب، لا يجوز. | `src/content/content.json:49` | Animated entrance (fades in, 1 s, 0.6 s delay), then static |
| T27 | DADO404.COM | `src/content/content.json:50` | Animated entrance (fades in, 1 s, 0.6 s delay), then static |

## 5. Animated, rotating, floating and disappearing text

The Digital Echoes. Each phrase appears in a free composition zone, holds, then sinks into shadow or dissolves into pixels; the collection rotates so the same phrase is never on screen twice at once. Desktop shows about 8–12 at once (including hidden “deep” ones), mobile about 3–4. With reduced motion they are not shown at all. Entrance animations of the hero texts (sections 2–3) play once and are not counted here.

| # | Exact text | Source | Behaviour |
|---|---|---|---|
| T24 | للمصداقية | `src/content/content.json:45` | Dynamic / animated (same echo animation), triggered by the sticker |
| T28 | كبس كبس | `src/content/content.json:53` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T29 | بوكش بوكش | `src/content/content.json:54` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T30 | مع حمادي في البوكس | `src/content/content.json:55` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T31 | تونس ما تخسرش | `src/content/content.json:56` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T32 | قطعتلي رزقي | `src/content/content.json:57` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T33 | داعمين يفرحوا بيا | `src/content/content.json:58` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T34 | يشطب | `src/content/content.json:59` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T35 | لا يجوز | `src/content/content.json:60` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T36 | لا للرذيلة | `src/content/content.json:61` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T37 | بيسو وقلوب | `src/content/content.json:62` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T38 | بص طراشق | `src/content/content.json:63` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T39 | للمصداقية | `src/content/content.json:64` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T40 | كبارة | `src/content/content.json:65` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T41 | ولد الدرباكة | `src/content/content.json:66` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T42 | بعرورة | `src/content/content.json:67` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T43 | صاحب الدراجة | `src/content/content.json:68` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T44 | ولد سيدي بوسعيد | `src/content/content.json:69` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T45 | فجعة | `src/content/content.json:70` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T46 | دبابة ماقون | `src/content/content.json:71` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T47 | زبط | `src/content/content.json:72` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T48 | عم رزوقة | `src/content/content.json:73` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T49 | سمير الحاج | `src/content/content.json:74` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T50 | لوكا الحاجة | `src/content/content.json:75` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |
| T51 | باباكرارزي | `src/content/content.json:76` | Animated: emerges from blur, holds 4–15 s, sinks into shadow or dissolves into pixels |

## 6. Hidden text and dynamically generated content

Also dynamic, but not repeated in this table: every Digital Echo (section 5) is generated at runtime from the collection, and “deep” echoes are hidden until the light passes over them. When an echo leaves as pixels, `PixelEnvironment.tsx` draws the same text into an off-screen canvas and turns it into particles; no new text is created.

| # | Exact text | Source | Behaviour |
|---|---|---|---|
| T01 | التطبيقة السوداء — ما وراء الشاشة | `src/content/content.json:6` | Static (generated at build) |
| T02 | التطبيقة السوداء، تجربة رقمية ساخرة تستكشف عالم التيك توك التونسي وتناقضاته، بين العبث والواقع. | `src/content/content.json:7` | Static (generated at build) |
| T03 | التطبيقة السوداء — ما وراء الشاشة | `src/content/content.json:9` | Static (generated at build) |
| T04 | التطبيقة السوداء، تجربة رقمية ساخرة تستكشف عالم التيك توك التونسي وتناقضاته، بين العبث والواقع. | `src/content/content.json:10` | Static (generated at build) |
| T06 | التطبيقة السوداء: الصفحة الرئيسية | `src/content/content.json:17` | Static |
| T16 | من كبس كبس إلى مع حمادي في البوكس. | `src/content/content.json:24–28` | Animated entrance (fade + rise, 0.5 s delay), then static |
| T17 | صورة بالأبيض والأسود لمجموعة من الصغار والشباب التونسيين، أغلبهم يطلّوا للفوق بنظرة فيها حيرة، وطفلة مغطّسة في تليفونها؛ وأطراف الصورة تتفتّت لنقاط وبيكسلات | `src/content/content.json:30` | Static |
| T19 | الضوء يتبع المؤشر | `src/content/content.json:35` | Interactive / dynamic (depends on toggle state) |
| T20 | الضوء يمشي وحدو | `src/content/content.json:36` | Interactive / dynamic (depends on toggle state) |
| T21 | ملصق: دادو والفضائي | `src/content/content.json:41` | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each) |
| T22 | ملصق: المتفاجئ والفضائي | `src/content/content.json:42` | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each) |
| T23 | ملصق: المتأمّل | `src/content/content.json:43` | Dynamic + interactive: the button exists only while the sticker is shown (every 8–20 s, 3–6 s each) |
| T24 | للمصداقية | `src/content/content.json:45` | Dynamic / animated (same echo animation), triggered by the sticker |

## 7. Desktop- and mobile-specific text

| Text / group | Desktop | Mobile | Source |
|---|---|---|---|
| `navigation.lightToggle` (button label and both tooltips) | Shown on devices with a mouse (fine pointer + hover), not with reduced motion | Not shown | `src/content/content.json` → `navigation`; condition in `src/components/Hero.tsx` |
| Digital Echoes (24 phrases + `stickers.thinkingEcho`) | About 8–12 at once: faint ×4, medium ×4, orange ×1, deep ×3 | About 3–4 at once: faint ×1 (0 under 380 px wide), medium ×2, deep ×1; never orange | `content.json` → `echoes`; slots in `src/config/experience.ts` |
| `stickers.labels` | Up to 2 stickers at once | 1 sticker at a time | `content.json` → `stickers` |
| `footer` | One line | One line from 390 px; under 390 px the domain moves to a second line | `content.json` → `footer` |
| All other texts (brand, title, statement, supporting line, narrative, alt, SEO) | Same text | Same text (different layout and size; the supporting line wraps over two lines on narrow screens) | `content.json` |

## 8. SEO titles, descriptions and metadata

All generated into `dist/index.html` at build time from `content.json` (`vite.config.ts` + `src/content/seo.ts`); `index.html` in the repository holds placeholders only.

| # | Element | Exact text | Source |
|---|---|---|---|
| T01 | document `<title>` | التطبيقة السوداء — ما وراء الشاشة | `src/content/content.json:6` (`meta.title`) |
| T02 | meta description | التطبيقة السوداء، تجربة رقمية ساخرة تستكشف عالم التيك توك التونسي وتناقضاته، بين العبث والواقع. | `src/content/content.json:7` (`meta.description`) |
| T03 | Open Graph title | التطبيقة السوداء — ما وراء الشاشة | `src/content/content.json:9` (`meta.openGraph.title`) |
| T04 | Open Graph description | التطبيقة السوداء، تجربة رقمية ساخرة تستكشف عالم التيك توك التونسي وتناقضاته، بين العبث والواقع. | `src/content/content.json:10` (`meta.openGraph.description`) |
| — | `og:site_name` | التطبيقة السوداء | `brand.name` |
| — | `<html lang>` / `dir` | `ar-TN` / `rtl` | `meta.lang`, `meta.dir` |
| — | `og:locale` | `ar_TN` | `meta.openGraph.locale` |
| — | `og:type` | `website` | `meta.openGraph.type` |

There is no `og:image`, no Twitter card, no `robots.txt`, no sitemap and no web manifest in the repository.

## 9. Text by storage type

Every website text is in one JSON file. No TypeScript constant, array, component or HTML file holds website text any more.

| JSON section | Type | Entries |
|---|---|---|
| `meta` | object | title, description, Open Graph title / description (+ technical: lang, dir, type, locale) |
| `brand` | object | name, homeLinkLabel (template with `{brand}`) |
| `hero.titleLines` | array of texts | التطبيقة · السوداء |
| `hero.headline`, `hero.support`, `hero.artworkAlt` | texts | statement, supporting line, image alt |
| `hero.narrative` | array of objects `{ text, highlight? }` | 5 fragments (2 highlighted) |
| `navigation.lightToggle` | object | label, tooltipOn, tooltipOff |
| `stickers.labels`, `stickers.thinkingEcho` | object, text | 3 labels (the rocket is decorative and has none), 1 echo |
| `footer` | object | platform, signature, domain |
| `echoes` | array of texts or `{ text, weight?, ember? }` | 24 phrases |

## 10. All Arabic and Tunisian dialect words

110 unique words, each exactly as written, with how many times it occurs across all 50 entries (the assembled narrative sentence is not counted twice) and the entries it appears in. Words are listed in order of first appearance on the page and in the metadata.

| # | Word | Occurrences | Entries |
|---|---|---|---|
| 1 | التطبيقة | 7 | T01, T02, T03, T04, T05, T06, T07 |
| 2 | السوداء | 7 | T01, T02, T03, T04, T05, T06, T08 |
| 3 | ما | 3 | T01, T03, T31 |
| 4 | وراء | 2 | T01, T03 |
| 5 | الشاشة | 2 | T01, T03 |
| 6 | تجربة | 2 | T02, T04 |
| 7 | رقمية | 2 | T02, T04 |
| 8 | ساخرة | 2 | T02, T04 |
| 9 | تستكشف | 2 | T02, T04 |
| 10 | عالم | 2 | T02, T04 |
| 11 | التيك | 2 | T02, T04 |
| 12 | توك | 2 | T02, T04 |
| 13 | التونسي | 2 | T02, T04 |
| 14 | وتناقضاته | 2 | T02, T04 |
| 15 | بين | 2 | T02, T04 |
| 16 | العبث | 2 | T02, T04 |
| 17 | والواقع | 2 | T02, T04 |
| 18 | الصفحة | 1 | T06 |
| 19 | الرئيسية | 1 | T06 |
| 20 | مصير | 1 | T09 |
| 21 | جيل | 1 | T09 |
| 22 | كامل | 1 | T09 |
| 23 | مجهول | 1 | T09 |
| 24 | هذا | 1 | T10 |
| 25 | الموقع | 1 | T10 |
| 26 | برعاية | 1 | T10 |
| 27 | بص | 2 | T10, T38 |
| 28 | طراشق | 3 | T10, T25, T38 |
| 29 | و | 3 | T10, T25 |
| 30 | تحت | 1 | T10 |
| 31 | حماية | 1 | T10 |
| 32 | إدارة | 1 | T10 |
| 33 | الطراشق | 1 | T10 |
| 34 | شخصيا | 1 | T10 |
| 35 | من | 2 | T11, T17 |
| 36 | كبس | 4 | T12, T28 |
| 37 | إلى | 1 | T13 |
| 38 | مع | 2 | T14, T30 |
| 39 | حمادي | 2 | T14, T30 |
| 40 | في | 3 | T14, T17, T30 |
| 41 | البوكس | 2 | T14, T30 |
| 42 | صورة | 1 | T17 |
| 43 | بالأبيض | 1 | T17 |
| 44 | والأسود | 1 | T17 |
| 45 | لمجموعة | 1 | T17 |
| 46 | الصغار | 1 | T17 |
| 47 | والشباب | 1 | T17 |
| 48 | التونسيين | 1 | T17 |
| 49 | أغلبهم | 1 | T17 |
| 50 | يطلّوا | 1 | T17 |
| 51 | للفوق | 1 | T17 |
| 52 | بنظرة | 1 | T17 |
| 53 | فيها | 1 | T17 |
| 54 | حيرة | 1 | T17 |
| 55 | وطفلة | 1 | T17 |
| 56 | مغطّسة | 1 | T17 |
| 57 | تليفونها | 1 | T17 |
| 58 | وأطراف | 1 | T17 |
| 59 | الصورة | 1 | T17 |
| 60 | تتفتّت | 1 | T17 |
| 61 | لنقاط | 1 | T17 |
| 62 | وبيكسلات | 1 | T17 |
| 63 | حرّك | 1 | T18 |
| 64 | الضوء | 3 | T18, T19, T20 |
| 65 | يتبع | 1 | T19 |
| 66 | المؤشر | 1 | T19 |
| 67 | يمشي | 1 | T20 |
| 68 | وحدو | 1 | T20 |
| 69 | ملصق | 3 | T21, T22, T23 |
| 70 | دادو | 1 | T21 |
| 71 | والفضائي | 2 | T21, T22 |
| 72 | المتفاجئ | 1 | T22 |
| 73 | المتأمّل | 1 | T23 |
| 74 | للمصداقية | 2 | T24, T39 |
| 75 | منصة | 1 | T25 |
| 76 | المعشعش | 1 | T25 |
| 77 | سطل | 1 | T25 |
| 78 | يشطب | 2 | T26, T34 |
| 79 | لا | 3 | T26, T35, T36 |
| 80 | يجوز | 2 | T26, T35 |
| 81 | بوكش | 2 | T29 |
| 82 | تونس | 1 | T31 |
| 83 | تخسرش | 1 | T31 |
| 84 | قطعتلي | 1 | T32 |
| 85 | رزقي | 1 | T32 |
| 86 | داعمين | 1 | T33 |
| 87 | يفرحوا | 1 | T33 |
| 88 | بيا | 1 | T33 |
| 89 | للرذيلة | 1 | T36 |
| 90 | بيسو | 1 | T37 |
| 91 | وقلوب | 1 | T37 |
| 92 | كبارة | 1 | T40 |
| 93 | ولد | 2 | T41, T44 |
| 94 | الدرباكة | 1 | T41 |
| 95 | بعرورة | 1 | T42 |
| 96 | صاحب | 1 | T43 |
| 97 | الدراجة | 1 | T43 |
| 98 | سيدي | 1 | T44 |
| 99 | بوسعيد | 1 | T44 |
| 100 | فجعة | 1 | T45 |
| 101 | دبابة | 1 | T46 |
| 102 | ماقون | 1 | T46 |
| 103 | زبط | 1 | T47 |
| 104 | عم | 1 | T48 |
| 105 | رزوقة | 1 | T48 |
| 106 | سمير | 1 | T49 |
| 107 | الحاج | 1 | T49 |
| 108 | لوكا | 1 | T50 |
| 109 | الحاجة | 1 | T50 |
| 110 | باباكرارزي | 1 | T51 |

## 11. All phrases, expressions and sentences

33 unique phrases (two or more words), exactly as written:

| # | Phrase | Words | Entries |
|---|---|---|---|
| 1 | التطبيقة السوداء — ما وراء الشاشة | 5 | T01, T03 |
| 2 | التطبيقة السوداء، تجربة رقمية ساخرة تستكشف عالم التيك توك التونسي وتناقضاته، بين العبث والواقع. | 14 | T02, T04 |
| 3 | التطبيقة السوداء | 2 | T05 |
| 4 | التطبيقة السوداء: الصفحة الرئيسية | 4 | T06 |
| 5 | مصير جيل كامل... مجهول. | 4 | T09 |
| 6 | هذا الموقع برعاية بص طراشق و تحت حماية إدارة الطراشق شخصيا | 11 | T10 |
| 7 | كبس كبس | 2 | T12, T28 |
| 8 | مع حمادي في البوكس | 4 | T14, T30 |
| 9 | من كبس كبس إلى مع حمادي في البوكس. | 8 | T16 |
| 10 | صورة بالأبيض والأسود لمجموعة من الصغار والشباب التونسيين، أغلبهم يطلّوا للفوق بنظرة فيها حيرة، وطفلة مغطّسة في تليفونها؛ وأطراف الصورة تتفتّت لنقاط وبيكسلات | 23 | T17 |
| 11 | حرّك الضوء | 2 | T18 |
| 12 | الضوء يتبع المؤشر | 3 | T19 |
| 13 | الضوء يمشي وحدو | 3 | T20 |
| 14 | ملصق: دادو والفضائي | 3 | T21 |
| 15 | ملصق: المتفاجئ والفضائي | 3 | T22 |
| 16 | ملصق: المتأمّل | 2 | T23 |
| 17 | منصة المعشعش و طراشق و سطل | 6 | T25 |
| 18 | يشطب، لا يجوز. | 3 | T26 |
| 19 | بوكش بوكش | 2 | T29 |
| 20 | تونس ما تخسرش | 3 | T31 |
| 21 | قطعتلي رزقي | 2 | T32 |
| 22 | داعمين يفرحوا بيا | 3 | T33 |
| 23 | لا يجوز | 2 | T35 |
| 24 | لا للرذيلة | 2 | T36 |
| 25 | بيسو وقلوب | 2 | T37 |
| 26 | بص طراشق | 2 | T38 |
| 27 | ولد الدرباكة | 2 | T41 |
| 28 | صاحب الدراجة | 2 | T43 |
| 29 | ولد سيدي بوسعيد | 3 | T44 |
| 30 | دبابة ماقون | 2 | T46 |
| 31 | عم رزوقة | 2 | T48 |
| 32 | سمير الحاج | 2 | T49 |
| 33 | لوكا الحاجة | 2 | T50 |

Single-word texts (11): التطبيقة · السوداء · من · إلى · للمصداقية · يشطب · كبارة · بعرورة · فجعة · زبط · باباكرارزي

## 12. Duplicate texts

### 12.1 Exact duplicates (the same text in more than one entry)

| Text | Count | Entries and sources |
|---|---|---|
| التطبيقة السوداء — ما وراء الشاشة | 2 | T01 `src/content/content.json:6`; T03 `src/content/content.json:9` |
| التطبيقة السوداء، تجربة رقمية ساخرة تستكشف عالم التيك توك التونسي وتناقضاته، بين العبث والواقع. | 2 | T02 `src/content/content.json:7`; T04 `src/content/content.json:10` |
| كبس كبس | 2 | T12 `src/content/content.json:25`; T28 `src/content/content.json:53` |
| مع حمادي في البوكس | 2 | T14 `src/content/content.json:27`; T30 `src/content/content.json:55` |
| للمصداقية | 2 | T24 `src/content/content.json:45`; T39 `src/content/content.json:64` |

### 12.2 Texts repeated inside longer texts

| Text | Also appears inside |
|---|---|
| التطبيقة السوداء | T01, T02, T03, T04, T06 |
| التطبيقة | T01, T02, T03, T04, T05, T06 |
| السوداء | T01, T02, T03, T04, T05, T06 |
| كبس كبس | T16 |
| مع حمادي في البوكس | T16 |
| يشطب | T26 |
| لا يجوز | T26 |
| بص طراشق | T10 |

Notes:
- `كبس كبس` and `مع حمادي في البوكس` are both highlighted in the static hero narrative and part of the floating Digital Echoes, so they can be on screen twice at the same moment (once static, once floating).
- `بص طراشق` is an echo and also part of the supporting line (`hero.support`).
- `footer.signature` (يشطب، لا يجوز.) contains the echoes `يشطب` and `لا يجوز`; both can be on screen at the same time as the footer.
- `للمصداقية` is in the echo list and is also the sticker-triggered echo (`stickers.thinkingEcho`). The echo system never shows it twice at once.
- The brand `التطبيقة السوداء` is written once for the page (`brand.name`, also used by `brand.homeLinkLabel` through `{brand}` and by `og:site_name`). It is repeated as literal text at the start of `meta.title`, `meta.description` and the Open Graph texts, and split across `hero.titleLines`.
- `meta.title` = `meta.openGraph.title` and `meta.description` = `meta.openGraph.description`: kept as separate keys so link previews can be worded differently later.
- The `echoes` list has no duplicates; the validator (`src/content/schema.ts`) refuses any (the build fails).

## 13. Arabic text outside the website (not rendered)

Listed for completeness. These occurrences are in comments, documentation or build metadata and never appear on the website.

| Text | Source | Kind |
|---|---|---|
| ما وراء الشاشة | `src/components/ShadowLighting.tsx:8` | Code comment (internal name of the reveal effect) |
| التطبيقة السوداء | `README.md:1` | Documentation heading |
| التطبيقة السوداء | `Dockerfile:1` | Dockerfile comment |
| التطبيقة السوداء | `Dockerfile:37` | Container image label (org.opencontainers.image.description), not on the website |

## 14. Consolidated list without duplicates

Every unique website text, once (44 texts), in page order: metadata, header, hero, controls, accessibility text, then the Digital Echoes.

1. التطبيقة السوداء — ما وراء الشاشة
2. التطبيقة السوداء، تجربة رقمية ساخرة تستكشف عالم التيك توك التونسي وتناقضاته، بين العبث والواقع.
3. التطبيقة السوداء
4. التطبيقة السوداء: الصفحة الرئيسية
5. التطبيقة
6. السوداء
7. مصير جيل كامل... مجهول.
8. هذا الموقع برعاية بص طراشق و تحت حماية إدارة الطراشق شخصيا
9. من
10. كبس كبس
11. إلى
12. مع حمادي في البوكس
13. من كبس كبس إلى مع حمادي في البوكس.
14. صورة بالأبيض والأسود لمجموعة من الصغار والشباب التونسيين، أغلبهم يطلّوا للفوق بنظرة فيها حيرة، وطفلة مغطّسة في تليفونها؛ وأطراف الصورة تتفتّت لنقاط وبيكسلات
15. حرّك الضوء
16. الضوء يتبع المؤشر
17. الضوء يمشي وحدو
18. ملصق: دادو والفضائي
19. ملصق: المتفاجئ والفضائي
20. ملصق: المتأمّل
21. للمصداقية
22. منصة المعشعش و طراشق و سطل
23. يشطب، لا يجوز.
24. بوكش بوكش
25. تونس ما تخسرش
26. قطعتلي رزقي
27. داعمين يفرحوا بيا
28. يشطب
29. لا يجوز
30. لا للرذيلة
31. بيسو وقلوب
32. بص طراشق
33. كبارة
34. ولد الدرباكة
35. بعرورة
36. صاحب الدراجة
37. ولد سيدي بوسعيد
38. فجعة
39. دبابة ماقون
40. زبط
41. عم رزوقة
42. سمير الحاج
43. لوكا الحاجة
44. باباكرارزي

### Consolidated word list

All 110 unique words, once each, in order of first appearance:

التطبيقة · السوداء · ما · وراء · الشاشة · تجربة · رقمية · ساخرة · تستكشف · عالم · التيك · توك · التونسي · وتناقضاته · بين · العبث · والواقع · الصفحة · الرئيسية · مصير · جيل · كامل · مجهول · هذا · الموقع · برعاية · بص · طراشق · و · تحت · حماية · إدارة · الطراشق · شخصيا · من · كبس · إلى · مع · حمادي · في · البوكس · صورة · بالأبيض · والأسود · لمجموعة · الصغار · والشباب · التونسيين · أغلبهم · يطلّوا · للفوق · بنظرة · فيها · حيرة · وطفلة · مغطّسة · تليفونها · وأطراف · الصورة · تتفتّت · لنقاط · وبيكسلات · حرّك · الضوء · يتبع · المؤشر · يمشي · وحدو · ملصق · دادو · والفضائي · المتفاجئ · المتأمّل · للمصداقية · منصة · المعشعش · سطل · يشطب · لا · يجوز · بوكش · تونس · تخسرش · قطعتلي · رزقي · داعمين · يفرحوا · بيا · للرذيلة · بيسو · وقلوب · كبارة · ولد · الدرباكة · بعرورة · صاحب · الدراجة · سيدي · بوسعيد · فجعة · دبابة · ماقون · زبط · عم · رزوقة · سمير · الحاج · لوكا · الحاجة · باباكرارزي
