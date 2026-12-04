# CLAUDE.md — i-amorim

## HARD RULE: this repository is PUBLIC
Everything committed here is visible to the world, including the git history.

**Never commit:** personal data (address, ID/tax numbers, phone, bank details), private emails,
chat logs, contracts/invoices, secrets (service-account files, passwords), unreleased footage or photos.
Admin access is by Firebase Auth **UID** in the rules — UIDs are fine, emails are not.
The Firebase *web* config (`website/src/lib/firebase-config.ts`) is public by design and may be committed.
The contact email + Instagram are content (back-office → Firestore `site/about`), never hard-coded.

## Project
Portfolio of Inês Amorim — photographer and film director. Design brief: a white sheet of paper
with photographs on it, like a photo album (based on her Adobe Portfolio mock-up).
Same architecture as `dovskyrick/nhecus` and `dovskyrick/dovsky` → `dovsky-alt/`:
Vite + React + TypeScript + Firebase (Firestore + Storage + Auth), hash routing, back-office at `/admin/`.

- `website/` — header: ABOUT · WORK left, name centred, logo drawing right (`public/logo.png`, replaceable in the back-office).
- **Work** = two-column grid of 16:9 covers; hover shows title + year; click → `#work/<slug>` project page
  (YouTube/Vimeo embed via `lib/video.ts`, text, credits, photo gallery, prev/next).
- **About** = portrait (optional), bio, copyable email (no mailto:), Instagram/Vimeo links.
- Firestore: `projects/{id}` (see `lib/types.ts`), `site/about`. Storage: `projects/`, `site/` (images only).
- The back-office edits content only (projects, order, drafts, photos, about, logo) — not layout or theme.
- No Firebase config ⇒ demo mode (placeholder projects from `src/data/defaults.ts`, "demo content" badge).
- Deploy: push → GitHub Pages (`deploy-pages.yml`) = test site dovskyrick.github.io/i-amorim.
  Live site inesamorim.site = Firebase Hosting (`firebase-hosting.yml`), **manual only**: Actions → Run workflow.
  Human steps: `docs/HIL-*.md`.
