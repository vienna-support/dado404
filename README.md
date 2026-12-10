# التطبيقة السوداء: Shadow Generation

A single-screen Tunisian digital experience: *one face, an entire generation, between light and darkness.*
It's in Tunisian Arabic, RTL.

**Stack:** React 19, TypeScript (strict), Vite, Tailwind CSS v4, Framer Motion, Canvas 2D (pixel environment only).
Fonts are self-hosted with Fontsource: Noto Kufi Arabic (display) and IBM Plex Sans Arabic (text).

```bash
npm install
npm run art        # build the responsive hero images from art/source/
npm run dev
npm run build      # type-check + production build (fails on invalid content)
npm run typecheck
npm run content:check   # validate src/content/content.json only
```
No linter is configured in this project.

## Versions
- `main`, tag `approved-pixel-mosaic`: the previously approved version, kept intact.
- tag `shadow-generation-1`: the first Shadow Generation pass.
- tag `shadow-generation-2`: Shadow Generation 2.0.
- `black-screen`: The Black Screen refinement (this version), awaiting approval; `main` and the tags stay untouched.

## Editing the content

**All website text lives in one file: `src/content/content.json`.** Components and TypeScript files hold no text of their own. Edit the JSON, run `npm run content:check`, then build or deploy (see below). The file is UTF-8: write Arabic and Tunisian dialect directly, exactly as it should appear.

| Section | What it controls | Where it appears |
|---|---|---|
| `meta.title` | Browser tab title, search result title (about 60 characters max) | `<title>` |
| `meta.description` | Search result snippet (about 155–160 characters max) | `<meta name="description">` |
| `meta.openGraph.title`, `.description` | Link previews (WhatsApp, Facebook, X, …) | `og:title`, `og:description` |
| `meta.openGraph.type`, `.locale`, `meta.lang`, `meta.dir` | Technical metadata (`website`, `ar_TN`, `ar-TN`, `rtl`); normally unchanged | `<html lang dir>`, `og:type`, `og:locale` |
| `brand.name` | Brand in the header (top right); also `og:site_name` | header |
| `brand.homeLinkLabel` | Screen-reader label of the brand link; `{brand}` is replaced by `brand.name` | header (hidden) |
| `hero.titleLines` | The big title, one entry per line (1–3); the last line is orange | hero |
| `hero.headline` | Statement under the title (after the small orange line) | hero |
| `hero.support` | Supporting line under the statement; long text wraps on its own | hero |
| `hero.narrative` | The line under the divider, as fragments joined in order. `"highlight": true` makes a fragment bold (quoted). Put the spaces in the plain fragments: `{ "text": " إلى " }` | hero |
| `hero.artworkAlt` | Description of the group portrait for screen readers | image `alt` (hidden) |
| `navigation.lightToggle` | Header button label (`label`) and its tooltip while the light follows the mouse (`tooltipOn`) or moves on its own (`tooltipOff`); desktop with a mouse only | header |
| `stickers.labels` | Screen-reader labels of the three interactive stickers (the rocket is decorative and has none) | stickers (hidden) |
| `stickers.thinkingEcho` | Expression that sometimes floats near the thinking-man sticker (no bubble, never his words) | Digital Echoes |
| `footer.platform` | Platform line (muted) | footer, bottom right |
| `footer.signature` | Satirical signature (subtle orange), after the platform line | footer, bottom right |
| `footer.domain` | Domain, shown left to right in spaced capitals | footer, bottom left |
| `echoes` | The floating Digital Echoes | around the portrait and text |

**Echoes.** To add one, add a line to the `echoes` list; to remove one, delete its line (mind the commas: no comma after the last entry). Each entry is either a plain text or an object with optional settings, and the two forms can be mixed freely:

```json
"echoes": [
  "كبس كبس",
  { "text": "بوكش بوكش", "weight": 3 },
  { "text": "زبط", "enabled": false },
  { "text": "فجعة", "ember": false }
]
```

| Setting | Default | Meaning |
|---|---|---|
| `text` | required | The phrase, exactly as it should appear |
| `weight` | `1` | Whole number 1–10: how often it comes up relative to the others (`3` ≈ three times as often) |
| `enabled` | `true` | `false` keeps the phrase in the file but never shows it (switch it back on later without retyping) |
| `ember` | `true` | `false` never shows it in orange |

A plain text is the same as `{ "text": "…" }` with all defaults. No phrase may appear twice, enabled or not, and at least one must be enabled. `stickers.thinkingEcho` has its own setting: disabling the same phrase in `echoes` does not stop the sticker from showing it (the check warns about this). 1–4 words read best: longer phrases wrap onto two lines in narrow places and are skipped when there is no room. The list holds up to 300 entries.

**Notes.** A key that starts with `_` is ignored, so you can leave notes: `"_note": "…"`. `"$schema"` lets editors such as VS Code autocomplete and underline mistakes while typing (rules in `src/content/content.schema.json`).

**Validation.** `npm run content:check` reports, in plain words, missing or empty texts, unknown keys (typos), duplicate echoes, wrong types (e.g. a weight that is not a whole number from 1 to 10), a list with every echo disabled, and spaces around highlighted fragments. It warns, without failing, about texts that may be too long for search results or the mobile layout. The production build runs the same check and **refuses to build** with invalid content, so a broken file never reaches the server. A JSON syntax error (a missing comma or quote) is reported with its line.

**How the SEO works.** `index.html` holds placeholders only. At build time `vite.config.ts` fills in `<html lang dir>`, `<title>`, the description and the Open Graph tags from `content.json`, so search engines and link previews see the real text without running JavaScript. Check it after a build: `grep -E '<title>|description|og:' dist/index.html`.

**Preview locally.** `npm run dev` (the page updates on save; the dev server restarts itself when `content.json` changes, so the `<head>` updates too), or `npm run build && npm run preview`.

**Publishing a content change.** Commit and push `src/content/content.json`, then on the server run the steps under *Updating the website* below (`git pull`, `docker compose build`, `docker compose up -d`). The Docker build validates the content and regenerates the metadata. Nothing else changes. Link previews on social networks are cached by each platform and can take a while to refresh (Facebook's Sharing Debugger can force it).

| File | Role |
|---|---|
| `src/content/content.json` | The text (edit this) |
| `src/content/content.schema.json` | Editor autocompletion and inline errors |
| `src/content/schema.ts` | Types and validation rules |
| `src/content/index.ts` | Typed access for the components (`content`, `brand`, `expressionEntries`) |
| `src/content/seo.ts`, `vite.config.ts` | Build-time `<head>` generation |
| `scripts/check-content.mjs` | `npm run content:check` |

## Artwork

The hero uses one asset, the **tall group composition** of fictional Tunisian children and teens: `art/source/group.png` (941 × 1672), on desktop and on mobile. `art/source/group-landscape.png` is the earlier landscape version. It is kept for reference and not built.

**Missing asset: a higher-resolution version of the same artwork, ≥ 2000 px wide.** Desktop shows it at 500–1230 CSS px wide, and at up to about 2500 device px on 2× screens. The 941 px source is upscaled there, and its fine texture softens on large and retina screens. Replace `art/source/group.png` and run `npm run art`. If the composition changes, also update the face boxes in `src/content/artDirection.ts`.

`npm run art` does sRGB conversion, downscaling to responsive widths (never upscaling) and AVIF/WebP encoding. Nothing else: no tone curve, contrast, halftone, pixelation or alpha.

## Layers

| layer | file | technique |
|---|---|---|
| ShadowBackground | `ShadowBackground.tsx` | Absolute black (#050505), shadow pools on the typography side, a very fine halftone texture in the dark half only. CSS. |
| HeroArtwork | `HeroArtwork.tsx` | `<picture>` with AVIF/WebP `srcset` at its intrinsic ratio (never stretched). Desktop: about 1.5 screens tall, heads about 9 % from the top, the bottom sinking below the fold, fitted before the measured text column (about 60–65 % of the width). CSS masks keep every edge seamless. A drifting, directional shade turns the side towards the text and the floor into shadow. |
| ShadowLighting (RevealInteraction) | `ShadowLighting.tsx`, `src/lib/reveal.ts` | **THE REVEAL.** An invisible light field, a coarse grid that the light writes into and that fades back to darkness over about 2 s. Where the light passes, hidden expressions become readable, a fine shadow texture and the pixels surface, and the fragments react. There is no visible spotlight shape and the cursor is untouched. Desktop with a mouse and the toggle on: the light follows the pointer. Otherwise it drifts slowly through the artwork and the dark centre. Mobile: the same drift, and a tap leaves a brief reveal (passive listener, scrolling never blocked, no motion permission). A whisper-level lit window (brightness 1.1) gives the faces depth without over-lighting them. |
| PixelEnvironment | `PixelEnvironment.tsx` | Two canvases. **Static** (drawn once per layout): square clusters on a fine pitch, gathered by noise into organic fragments. They are orange-heavy at the group's left edge and sparse at the hair line and where the group sinks. A **bridge** of sparse fragments runs from the artwork's edge across the centre and thins out before the title, so the page reads as one composition, not two columns. Soft-edged halftone dots sit in the dark. **Hidden texture:** a fine shadow halftone, drawn only inside the reveal field. It never covers the body of the artwork (no double halftone), a face or the text. **Live:** squares twinkle, some detach and drift (outward from the edge, or along the bridge, fading before the text), revealed cells glow, fragments gather around an emerging echo and a leaving echo turns into squares. Large areas stay fully dark. |
| ShadowEchoes (Digital Echoes 2.0) | `ShadowEchoes.tsx`, `src/content/content.json` → `echoes` | The expressions as real Arabic HTML text, in composition zones, with collision checks against faces, title, text, brand, stickers and each other, and never clipped. Short expressions never break onto two lines. Independent **slots per depth**, each on its own 3–6 s rhythm (nothing changes in sync): **faint** (large, distant gray), **medium** (readable gray / warm white), **ember** (the rare orange, at most one) and **deep** (hidden until the reveal field uncovers them, swapped only while unseen). About 8–12 at once on desktop (deep included), 3–4 on mobile (kept low for readability). At most two per zone and one faint per zone; never the same phrase twice at once. Phrases are the `echoes` list in `content.json` (plain strings or `{ text, weight, ember }`), ready for 100–150 entries; they are ambient expressions, never quotations attributed to anyone. |
| StickerEngine | `StickerEngine.tsx`, `public/stickers/` | The owner's four stickers, shown untouched (original colours, proportions, transparency), as rare easter eggs. **Rocket 23** (rare, 45 s cooldown) flies lower-left → upper-right with a slight lean and a faint orange pixel trail. **Dado + alien** rises from the bottom or a side, leans toward the pointer, hops on tap / click / Enter, leaves in a pixel dissolve. **Surprised man + alien** peeks in from an edge, gives a small start, retreats into the dark, and sometimes turns up right after Dado. **Thinking man** floats in negative space (never over the portrait) and sometimes an ambient echo (`stickers.thinkingEcho` in `content.json`) surfaces nearby, with no bubble or attribution. 90–130 px on desktop, 60–85 px on mobile; at most 2 / 1 at once; every 8–20 s; never over faces, headline, text, brand or readable echoes. Interactive stickers are labelled `<button>`s (focus or hover keeps them on screen). Web Animations (transform, opacity, filter only); paused with the tab hidden; off with reduced motion. |
| MinimalFooter | `MinimalFooter.tsx` | One quiet line at the bottom of the screen: platform text (muted) and the satirical signature (subtle orange) at the RTL start, the domain (left to right, spaced capitals) at the end. In the page flow below the hero text, never over it. Wraps onto two lines only on the narrowest phones (< 390 px), respects the iPhone home-indicator area. It is the stage's floor: echoes keep out of it, the pixel clusters keep clear of its text, and the sticker layer ends at its top edge, so stickers rise from behind the footer line and never cover it. |
| HeroTypography + MinimalNavigation | `Hero.tsx`, `MinimalNavigation.tsx` | Title (warm white / orange), statement with a small orange line, supporting line, narrative. Brand at the top right. At the top left, the light toggle (`navigation.lightToggle` in `content.json`) is a real toggle button (`aria-pressed`, mouse devices only) that switches between pointer-following and the autonomous light. |

Shared state (`src/lib/stage.ts`) carries the frame, face boxes, light and echo bursts between layers without React re-renders.

**Entrance:**
- 0–0.5 s: the title, statement and group are already there, and the first fragments appear.
- 0.5–1.3 s: the clusters and shadows deepen.
- From 1.2 s: echoes begin and the light wakes.
- Then a calm ambient state.

No loading screen. All text is in the DOM from the first paint and is not delayed by animation.

## Effect switches

`src/config/effects.ts` holds one flag per effect: `revealField`, `deepEchoes`, `revealTexture`, `touchReveal`, `pixelBridge`, `echoAura`, `litWindow`, `shadowDrift`, `denseEchoes` (off: the 2.0 echo density), `stickers` (the whole engine), one per character (`stickerRocket`, `stickerDadoAlien`, `stickerManAlien`, `stickerManThinking`) and `stickerTrail`. Tuning (echo slots per depth, hold times, ember chance, sticker sizes, intervals, durations, weights, max active, safe margins) lives in `src/config/experience.ts`. Set one to `false` and rebuild to compare or roll it back. With all of them off, the page falls back to the 2.0 behaviour (tested at 1440 × 900 and 390 × 844).

**Layout:**
- **Desktop:** the artwork is fitted against the *measured* edge of the text column, so the subject ends before the type at every width.
- **Mobile:** brand → portrait → transition → title → statement → support → narrative. The last face ends above 52 % of the screen height. The text never starts above it: on short screens the page grows instead of overlapping.

## Accessibility and performance
- `lang="ar-TN" dir="rtl"`, real text, Arabic alt text for the artwork. The echoes are decorative (`aria-hidden`).
- `prefers-reduced-motion`: a complete static composition, with no loops and no echoes.
- Animation loops pause off screen and in hidden tabs. DPR is capped at 2. No layout shift by construction (the artwork is absolutely positioned).

---

# Production deployment (dado404.com)

## Architecture

```
Internet ──443/80──▶ yakin-caddy-1 (existing, caddy:2.9.1-alpine, TLS + HTTP/2/3)
                          │  Docker network: yakin-edge (external)
                          ▼
                     dado404:80  (this project: nginx 1.28 on Alpine, static files only)
```

- **Independent Compose project.** The project is `dado404` (`docker-compose.yml`) with one service, `dado404`, and it lives in `/opt/dado404`. It shares nothing with Yakin except the `yakin-edge` network. It is not attached to any Yakin database, scanner or worker network.
- **No host ports.** The container is reachable only through Docker DNS as `dado404:80` on `yakin-edge`.
- **Image** (`Dockerfile`, multi-stage):
  - Build stage: `node:24-bookworm-slim` (Node 24 LTS; Vite 8 needs `^20.19 || >=22.12`). It runs `npm ci --ignore-scripts`, then `npm run build`, then fails if `dist/index.html` or the JS bundle is missing.
  - Runtime stage: `nginx:1.28-alpine`, holding only `dist/` and the nginx configuration. It has no Node.js, npm, sources or dev dependencies. The nginx configuration is checked with `nginx -t` at build time.
- **nginx** (`deploy/nginx/`):
  - Routing: SPA fallback to `index.html`. A missing file under `/assets/` returns a real 404, never the HTML page. Only GET and HEAD are allowed, and dotfiles are never served.
  - Compression and logging: gzip for text formats. Client IPs in the logs are taken from Caddy's `X-Forwarded-For`.
  - Caching:

    | Content | Cache-Control |
    |---|---|
    | `index.html` and app routes | `no-cache` (always revalidated) |
    | `/assets/*` (content-hashed) | `public, max-age=31536000, immutable` |
    | `favicon.svg` | one day |
    | Any error, 404 included | `no-store` |
  - Security headers (`deploy/nginx/security-headers.conf`): a CSP derived from the built site, plus nosniff, frame denial, `Referrer-Policy`, `Permissions-Policy`, COOP/CORP and HSTS (one year, this host only).
- **Container hardening** (`docker-compose.yml`):
  - Read-only root filesystem, with small tmpfs mounts for nginx's cache, pid and temp files.
  - `no-new-privileges` and all capabilities dropped except `CHOWN`, `SETUID`, `SETGID` and `NET_BIND_SERVICE` (nginx binds :80 and drops to the `nginx` user).
  - Limits: 128 MB memory, 0.5 CPU, 100 processes.
  - JSON log rotation at 3 × 10 MB, a `/healthz` health check, and `restart: unless-stopped`.

## Initial deployment

All commands run on the VPS. Docker requires `sudo`. Node.js is **not** needed on the host: the build runs inside Docker.

```bash
# 0. Preconditions
sudo docker network inspect yakin-edge --format '{{range .Containers}}{{.Name}} {{end}}'   # must list yakin-caddy-1
sudo docker inspect yakin-caddy-1 --format '{{.Config.Image}} | cmd: {{.Config.Cmd}} | mounts: {{range .Mounts}}{{.Source}}→{{.Destination}} {{end}}'

# 1. Code
sudo git clone https://github.com/vienna-support/dado404.git /opt/dado404
cd /opt/dado404

# 2. Build and start (no ports are published)
sudo docker compose build --pull
sudo docker compose up -d

# 3. Health (wait for "healthy")
sudo docker compose ps
sudo docker inspect -f '{{.State.Health.Status}}' dado404
sudo docker compose logs --tail=20 dado404

# 4. Internal connectivity: from inside the Caddy container, through Docker DNS
sudo docker exec yakin-caddy-1 wget -qO- http://dado404/healthz            # → ok
sudo docker exec yakin-caddy-1 wget -qO- http://dado404/ | grep -o '<title>.*</title>'
```

## Caddy integration

The site block is in `deploy/caddy/dado404.caddy`:

```caddyfile
dado404.com {
	encode zstd gzip
	reverse_proxy dado404:80
}
```

The optional `www` redirect is in `deploy/caddy/dado404-www.caddy`. Add it **only after** `www.dado404.com` has a DNS record pointing to this VPS; otherwise certificate issuance for it fails.

```caddyfile
www.dado404.com {
	redir https://dado404.com{uri} permanent
}
```

**Caddy runs with `admin off`, so `caddy reload` cannot be used.** New configuration takes effect only when the Caddy container restarts. Procedure:

```bash
CADDYFILE=/opt/yakin/app/deploy/caddy/Caddyfile
TS=$(date +%Y%m%d-%H%M%S)

# 1. Back up the active Caddyfile (keeps owner, mode and timestamps)
sudo cp -p "$CADDYFILE" "$CADDYFILE.bak-$TS"
sudo grep -n 'dado404' "$CADDYFILE" || echo "not present yet"      # never append twice

# 2. The dado404 container must already be healthy (see above)
sudo docker exec yakin-caddy-1 wget -qO- http://dado404/healthz

# 3. Append the site block. Existing site blocks and global options (admin off, ...) are untouched.
#    `>>` writes in place (same inode), so a single-file bind mount sees the change.
#    Do NOT use sed -i or an editor that replaces the file.
sudo sh -c "printf '\n' >> '$CADDYFILE' && cat /opt/dado404/deploy/caddy/dado404.caddy >> '$CADDYFILE'"
sudo tail -n 8 "$CADDYFILE"

# 4. Validate the COMPLETE configuration inside the existing container (same image, env and imports)
sudo docker exec yakin-caddy-1 caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
#    → must end with "Valid configuration". If not: restore at once and stop here.
#    sudo sh -c "cat '$CADDYFILE.bak-$TS' > '$CADDYFILE'"

# 5. Only after a successful validation: restart only the Caddy container
#    (a few seconds of interruption for the sites it serves; the Yakin app containers keep running)
sudo docker restart yakin-caddy-1
sudo docker logs --since 2m yakin-caddy-1 2>&1 | grep -iE 'error|dado404|certificate' | tail -20

# 6. Verify both sites (the first request may take a few seconds while the certificate is issued)
curl -sSI https://dado404.com | head -n 12
curl -sS https://dado404.com | grep -o '<title>.*</title>'
curl -sSI http://dado404.com | head -n 3          # → 308 redirect to https
curl -sSI https://yakin.live | head -n 5          # → unchanged
```

If the Caddy container's command contains `--watch`, Caddy reloads the file by itself as soon as it changes. Validation still applies: an invalid file is rejected and the running configuration is kept.

## Updating the website

```bash
cd /opt/dado404
sudo docker tag dado404:latest dado404:previous      # keep the running image for an instant rollback
sudo git pull --ff-only
sudo docker compose build --pull
sudo docker compose up -d                             # recreates only the dado404 container
sudo docker inspect -f '{{.State.Health.Status}}' dado404
curl -sSI https://dado404.com | grep -iE '^(HTTP|cache-control)'
sudo docker image prune -f                            # optional: removes dangling images only
```

A content-only change (`src/content/content.json`) follows exactly the same steps; run `npm run content:check` locally before pushing. Caddy does not need a restart for website updates. Browsers fetch the new `index.html` (`no-cache`), which points to new hashed asset files.

## Rollback

| What | How |
|---|---|
| Website version | `cd /opt/dado404 && sudo docker tag dado404:previous dado404:latest && sudo docker compose up -d --no-build` |
| A specific git version | `sudo git checkout <commit-or-tag> && sudo docker compose build && sudo docker compose up -d` (return later with `sudo git checkout main`) |
| Caddy configuration | `sudo sh -c "cat '$CADDYFILE.bak-<TS>' > '$CADDYFILE'"`, then `sudo docker exec yakin-caddy-1 caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile`, then `sudo docker restart yakin-caddy-1`, then check yakin.live |
| Remove Dado404 entirely | Roll back the Caddy configuration (above), then `cd /opt/dado404 && sudo docker compose down` (removes only the dado404 container; the external yakin-edge network is not touched) |

## Troubleshooting

| Symptom | Check |
|---|---|
| `502` from Caddy | `sudo docker compose ps` in `/opt/dado404` (running and healthy?) and `sudo docker exec yakin-caddy-1 wget -qO- http://dado404/healthz`. If the name does not resolve, `sudo docker network inspect yakin-edge` must list `dado404`. |
| Container `unhealthy` | `sudo docker compose logs --tail=50 dado404`. Check the nginx configuration with `sudo docker run --rm dado404:latest nginx -t`. |
| `network yakin-edge declared as external, but could not be found` | The Yakin stack (which creates the network) is not running. Do not create the network from this project. |
| Certificate not issued | DNS for `dado404.com` must point to this VPS, and ports 80 and 443 must reach Caddy. Check `sudo docker logs yakin-caddy-1 2>&1 \| grep -i dado404`. |
| Build fails at `npm ci` | `package-lock.json` must match `package.json` (commit both). The build needs outbound access to registry.npmjs.org. |
| Old version still shown | `curl -sSI https://dado404.com` must show `cache-control: no-cache`. The site has no service worker, so a normal reload picks up a new deploy. |
| A browser console reports a CSP violation | Something new loads from another origin or inline. Adjust `deploy/nginx/security-headers.conf` deliberately, then rebuild. |

## Security considerations

- **Exposure.** Only Caddy faces the internet. Dado404 publishes no ports and joins only `yakin-edge`. The image contains static files and nginx: no runtime, package manager or source.
- **Build supply chain.** `npm ci` installs exactly the lockfile, with install scripts disabled. Base images are pinned to a major/minor line (`node:24-bookworm-slim`, `nginx:1.28-alpine`); `--pull` on every build picks up their security patches.
- **Container.** Read-only filesystem, `no-new-privileges`, minimal capabilities, memory/CPU/process limits and log rotation. nginx workers run as the unprivileged `nginx` user.
- **HTTP.**
  - The CSP is strict and verified against the built site in Chromium, with zero violations: `script-src 'self'`, `style-src 'self'`, `font-src 'self' data:` (Vite inlines small font files), no frames, objects or workers. If you add third-party analytics, fonts or embeds, update it deliberately.
  - `server_tokens off` hides the nginx version. Only GET and HEAD are accepted, and dotfiles are never served.
  - HSTS is one year, for `dado404.com` only. `includeSubDomains` and `preload` are deliberately not set: add them only once every subdomain is HTTPS-only.
- **Caddy.** The existing global options (including `admin off`) and the existing site blocks stay exactly as they are; the dado404 block is only appended. Always back up and validate before restarting.
