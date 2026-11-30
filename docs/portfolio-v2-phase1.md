# Portfolio V2 — Phase 1 (Homepage) handoff

Status: homepage implemented and tested locally in an isolated branch. **Not merged, not deployed, nothing published.**
Scope: homepage only. All other pages are V1 and untouched.

## V1 preservation
| Item | Reference |
|---|---|
| V1 commit (live site, `main`) | `7986858c0163f1a512d70be2346f1ebf9171d5b8` |
| V1 tag (local) | `v1-final-2026-11-30` (annotated, points at `7986858`) |
| V1 backup branch (local) | `v1-backup` |
| V2 development branch | `portfolio-v2` (mirrored to the session branch `claude/hopeful-shannon-2n7wrh`, the only branch this session may push) |
| Full-history git bundle | `portfolio-v1-all-refs.bundle` — SHA-256 `5a80b5d3c77ac87ea3fac0a0c44bbeacfe5adda8263d2c7e883d8794553e87d6` |
| Working-tree archive of `main` | `portfolio-v1-main-7986858-tree.zip` — SHA-256 `7cda8ff6d15d5ce3e70e501a212ec8a430b6b20a742984ae3f4ed09354366801` |

Verification performed: bundle verified, then cloned into a throwaway directory; restored `origin/main` = `7986858`, 57 commits, `git fsck` clean, tree **identical** to `main` (389 tracked files). The zip passes an integrity test with 389 files.

The tag and `v1-backup` could **not** be pushed to the remote (HTTP 403: this session may only push its own branch). Until they are pushed from an authorised machine (`git push origin v1-final-2026-11-30 v1-backup`), the remote's `main` itself is the unchanged V1. The V1 homepage is also kept in this branch as `index-v1.html`.

## How the homepage is built
```
index.html                 static hero shell (paints without JS) + mount points
home/site-config.js        ALL editable settings (JSON-shaped; future Studio reads/writes this)
home/home.js               renderer: nav, dock, sections, footer from config + projects.js
home/home.css              design tokens + components
home/cinematic.js          the background film engine (WebGL + 2D fallback)
projects.js                existing catalog, expanded (see below) — still used by Work page / V1 code
Images/brand/              RH emblem, favicons, app icon, social card
Images/cinematic/          Horizon / Obsidian / Beyond: full, 1280 and portrait-crop WebP
```

### Central settings (`home/site-config.js`)
- `flagshipProjectId` — one id from `projects.js`; the whole flagship section follows (name, status, description, tech tags, links, media). `?flagship=<id>` previews another project (switch off with `allowPreviewOverrides:false`).
- `sections[]` — order and visibility of flagship / building / work / experience / about / contact.
- `background` — `mode` (`journey` | `single` | `static`), `initial` scene, scene list and image paths.
- `animation.intensity` — `cinematic` | `subtle` | `off` (OS reduced-motion and Data Saver always win).
- `work` — featured ids (or catalog `featured` order), counts, recent-list size.
- `branding` — palette, tone colours, font stack, emblem. `identity` — intro / headline / roles / CTAs.
- `profile`, `links` — verified professional data only (sourced from the existing Resume, Certifications, About and Contact pages).
- `nav` — primary links, "soon" items (Showcase, Studio — shown honestly, no link), "more" links.

### Catalog additions (`projects.js`)
- `portfolioUpdated` (ISO date): when the project last changed **in this portfolio**, taken from git history. Used by "Recently updated". It is *not* a launch date.
- `brand.icon`: only where a real icon asset exists (Game Design Copilot).
- Optional `visibility`: anything other than public/absent is excluded from every homepage list and from the flagship.
- Existing fields and consumers (`work.js`, `studio.js`) are unchanged.

### The cinematic film
One continuous camera journey rendered live in a fragment shader from the three approved stills:
Horizon (push toward the pavilion) → drives into the glowing glass with speed blur and a warm light flash → emerges in Obsidian → glides, drives on into the dark → emerges under the eclipse in Beyond → travels away toward the horizon and corona → the corona's light carries it back to Horizon. Loop length 51 s; the first view starts on settled Horizon.
Fog, shimmer, rays, dust, bloom, grain, vignette and lighting are procedural. Fallbacks: poster image (reduced motion, Data Saver, `intensity:'off'`), 2D transform fallback when WebGL is unavailable, portrait crops for phones, pause control, pauses when off-screen or tab hidden.
The stills are single images, so there is no true parallax and no vehicle is shown: the "drive" is camera motion only.

## Additional pages (phase 2 and 3, front-end only)
| Page | What it does |
|---|---|
| `Projects.html` | Project library: search, collections (All / Games / Web & software / Labs & concepts), status filter, sort (featured / recently updated / A–Z), card and compact-list layouts, empty state, shareable URL state. One card per catalog record. |
| `Project.html?id=` | Shared detail template for every project: status, summary, details, technology, media stage, links, related work. Projects that already have a case-study page keep that route and link to it. Unknown id → friendly not-found + `noindex`. |
| `Showcase.html` | Full-screen presentation: intro + one slide per project (or a collection), arrow keys, swipe, Space to pause autoplay, F for full screen (hidden where unsupported), Esc / Exit, reduced-motion starts paused. |
| `Card.html` | Digital business card: real `.vcf` download (name, title, email, portfolio and GitHub URLs only) and a QR code for the verified portfolio URL (vendored MIT `qrcode-generator`). |
| Ctrl/⌘ K palette | Search across projects and pages on every V2 page; Esc always closes. |

Shared code: `home/core.js` (navigation, dock, footer, palette, cards, media stage). Collections, status groups, search pages and feature tiles live in `home/site-config.js`.

## Test evidence (local, automated, Chromium/Playwright)
**Homepage suite: 82 passed, 0 failed.** Widths 320 / 390 / 768 / 1280 / 1920 (overflow, images, requests, console, nav/dock persistence, hero fit); flagship switched to every catalog project; `?flagship=` override and invalid id; a real edit of the served `site-config.js` (flagship, hidden section, intensity off); empty catalog; non-public record never shown; section order; keyboard order; Studio is honest; pause/resume; reduced motion; no-WebGL fallback; 11 internal links and in-page anchors.
**New-pages + regression suite: 126 passed, 4 failed (all four are pre-existing V1 issues, files untouched).** Every new page at 320 / 390 / 768 / 1024 / 1440 (no overflow, images load, no errors); library search/collection/status/sort/view/URL restore, no duplicate records, empty state; detail page for **all 11 projects** plus not-found; Showcase keys, swipe, wrap-around, collection switch, Esc exit, reduced motion; business card vCard content (no unverified details), QR render, real download; palette on three pages; nav Showcase link and honest Studio; and 18 existing V1 pages load.
Pre-existing V1 failures, not caused by V2 and not linked from the homepage: `Items.html`, `Weapons.html`, `Enemies.html` reference images that are not in the repository (`Images/Logo.png`, `Images/CustomizationImages/...`); `404.html` uses `/Portfolio/...` absolute paths, which only resolve under the GitHub Pages sub-path.
Measured first-view transfer (local server): ~1.1 MB desktop, ~0.85 MB phone. No real-network timings or GPU frame rates were possible here, so none are claimed.

## Not done / deferred
- **Private Studio, analytics, automatic sync, contact inbox, backups UI, JARVIS API**: need a real backend and owner authorisation; see `docs/adr-0001-studio-backend.md`. Nothing is faked; Studio shows "Soon".
- **RH emblem is a raster cut-out** of the approved concept board, not vector. A production SVG is still needed.
- Light/system theme, breadcrumbs, project-page custom themes, and the tailored-résumé/PDF builder are not built (the existing Résumé page and its PDF button are unchanged).
- Existing inner pages (About, Résumé, Contact, Certifications, case studies) keep their V1 look and header; the V2 navigation/footer are not applied to them. Visitors can move between both freely.
- Real-device checks (an actual iPhone / Safari) have not been done; emulation only. Contrast was reviewed visually, not with a tool.

## Placeholders to ignore
`riverhine.com`, `river@mtchs.org`, `noderoom.app`, QR codes, names, dates and metrics in the concept boards are illustrative and are **not** used anywhere in the code.
