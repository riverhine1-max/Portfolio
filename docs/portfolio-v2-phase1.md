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

## Test evidence (local, automated, Chromium/Playwright)
82 checks passed, 0 failed, covering: widths 320 / 390 / 768 / 1280 / 1920 (no horizontal overflow, no broken images, no failed requests, no console errors, nav / dock visible and persistent while scrolling, hero text inside the viewport); switching the flagship to **every** catalog project (name, status, tags, case-study link, media or clean text-only layout, no duplication in Selected work); `?flagship=` override and invalid-id fallback; a real edit of the served `site-config.js` (flagship changed, a section disabled, intensity `off`); empty catalog (flagship and building sections hidden, no errors); non-public record never shown; section order from config; keyboard Tab order (skip link, nav, CTAs); Showcase/Studio explain "not available yet" and never navigate; pause / resume and time freezing; reduced motion (poster only, content visible); no-WebGL fallback; all 11 distinct internal links resolve; in-page anchors exist.
Measured first-view transfer (local server, includes lazily-loaded flagship thumbnails): ~1.1 MB desktop, ~0.85 MB phone. No real-network timings or GPU frame-rate measurements were possible in this environment (software rendering), so none are claimed.

## Not done / deferred
- **RH emblem is a raster cut-out** of the approved concept board, not a vector. A production SVG recreation is still needed (brief item "recreate RH as scalable original vector artwork").
- No light theme, search, command palette or breadcrumbs (later phases). No Studio, Showcase, business card — shown only as clearly marked "soon / planned".
- Nav on other pages is still V1's; the new nav/footer are not yet shared components.
- Experience data are the verified items from the existing Resume page; project-detail "Currently building" derives from each project's listed status.
- Real-device checks (an actual iPhone / Safari) have not been done; emulation only. Contrast was reviewed visually, not with a tool.
- No GitHub Pages preview exists for this branch; review locally (`python3 -m http.server` in the repo root, open `/index.html`).

## Placeholders to ignore
`riverhine.com`, `river@mtchs.org`, `noderoom.app`, QR codes, names, dates and metrics in the concept boards are illustrative and are **not** used anywhere in the code.
