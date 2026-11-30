# ADR 0001 — Private Portfolio Studio and backend (DEFERRED)

Status: **deferred, not implemented, awaiting owner approval.** Date: 2026-11-30.

## Context
The master plan calls for an owner-only Studio (content editor, appearance, media, analytics, sync, backups, versioning) and a read-only API for JARVIS. The public site is static on GitHub Pages. A static host **cannot enforce private, owner-only operations**: any "login" implemented only in browser code would be a fake admin panel, which the brief explicitly forbids.

## Decision
Do **not** ship a Studio, login, analytics, sync or contact inbox until a real backend exists. In the meantime:
- The homepage, library, project pages, Showcase and digital card are fully static and data-driven (`home/site-config.js`, `projects.js`).
- Studio is shown as "Soon" with no link; no form, token or secret exists in the repository.
- `site-config.js` is deliberately JSON-shaped so a future Studio can read, validate and publish the same structure.

## Proposed architecture (to evaluate and approve before any provisioning)
- Public site stays on the existing URL; Studio API + auth + database + storage on a managed backend (candidates from the master plan: Supabase for Postgres/Auth/Storage, Vercel for server routes). Alternative: keep everything static and edit `site-config.js` / `projects.js` through pull requests.
- Draft and published snapshots stored separately; the public site reads only an allow-listed published projection.
- Single allow-listed owner identity, no public registration, server-side authorisation on every mutation, row- and storage-level policies, no service keys in the browser or repository.
- Version history with rollback; explicit publish; owner-only noindex preview.
- Integrations (GitHub releases, Vercel health, etc.) pull only allow-listed public fields, with provenance and manual override.
- JARVIS API: versioned, read-only, scoped and revocable tokens, audit log, rate limits.

## What is needed from the owner
1. Approval to create accounts / projects with a named provider.
2. Confirmation of current plan limits and cost at provisioning time (limits change; none are assumed here).
3. Decision on hosting: keep GitHub Pages for the public site, or migrate (the existing URL should be preserved if feasible).
4. Choice of owner sign-in method supported by the provider (passkey preferred, with a documented recovery path).

## Consequences
Until approved, there is no analytics, contact inbox, automatic sync, multi-device editing, scheduled content, or private dashboard. Content changes are made in the repository.
