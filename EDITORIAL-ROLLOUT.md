# ANRSH PRESSE — isolated rollout and acceptance checklist

ANRSH PRESSE is a separate magazine project. Never reuse or modify ANRSH DIGITAL Worker, D1, secrets, bindings, or production configuration.

## Current branch state

- Branch: `anrsh-presse-fix-2026-12-03`
- Pull request: #5 — review and test before any production release.
- The editor login and first-time setup email/password fields are intentionally blank. The editor-in-chief enters their own credentials; no password is prefilled.
- The first issue is dated 2 December 2026.
- Article media is stored in the magazine D1 database; this implementation does not require R2.
- The Pages preview must use a dedicated test Worker. The preview API proxy intentionally returns 503 when `ANRSH_WORKER_ORIGIN` is not configured; it must never silently fall back to production.

## Isolated test environment — required before end-to-end acceptance

1. Create a new D1 database dedicated to ANRSH PRESSE testing. Do not select the ANRSH DIGITAL database.
2. Apply these SQL files in order:
   - `schema.sql`
   - `migrations/0002_editorial.sql`
   - `migrations/0003_author_portrait.sql`
   - `migrations/0004_d1_media.sql`
3. Create a separate test Worker from this branch's `worker.js`; bind the test D1 database as `DB`.
4. Configure the test Worker with `ALLOWED_ORIGIN` equal to the exact Pages preview origin and a long random `VISITOR_PEPPER`.
5. Add a temporary `EDITOR_BOOTSTRAP_TOKEN` secret to the test Worker. Never commit secrets.
6. In Cloudflare Pages Preview environment only, set `ANRSH_WORKER_ORIGIN` to the dedicated test Worker URL. Do not point Preview at the production Worker.
7. Confirm `GET /api/health` reports a connected database and media support before testing editorial actions.
8. Create the editor account through the one-time setup screen using the temporary token, editor-in-chief email, and a unique password of at least 14 characters. Remove the bootstrap secret immediately after successful setup.

## Acceptance tests

- Open the Pages preview on mobile Chrome; verify Arabic, French, and English navigation.
- Confirm the first issue date is 2 December 2026 and the cover/archive opens.
- Submit an article with text and up to four supported images; verify the main image is shown and additional images are behind the plus/gallery control.
- Log in as editor; verify pending submissions, image previews, approve/reject, comments moderation, breaking-news publishing, and cover metadata.
- Verify public pages show approved content only and private editor routes require authentication.
- Verify visitor statistics, PWA manifest/service worker, print-to-PDF, and mobile layout.
- Check browser console and network responses; investigate every failed API request before release.

## Image storage

The D1 media migration creates `media_files`. Images are stored in D1 BLOB records (JPEG, PNG, or WebP; maximum 850 KB each; up to four article images). No R2 bucket or paid media service is required by this implementation.

## Editorial and privacy rules

- The magazine is free and must not collect membership fees or electronic membership payments.
- Membership and member registration belong to ANRSH DIGITAL, not this magazine.
- Contributions, comments, and breaking news remain pending until editorial approval.
- Do not expose private documents or editor credentials publicly.
- The public site must not reveal bootstrap tokens, passwords, session cookies, or private submission data.

## API routes

Public: `GET /api/health`, `POST /api/visit`, `GET /api/stats`, `GET /api/articles?lang=ar|fr|en`, `GET /api/breaking-news`, `GET /api/comments`, `POST /api/comments`, `GET /api/cover`, `POST /api/submissions`.

Admin: `POST /api/admin/setup`, `POST /api/admin/login`, `GET /api/admin/me`, `POST /api/admin/logout`, `GET /api/admin/submissions`, `PATCH /api/admin/articles?id=ID`, `GET /api/admin/comments`, `PATCH /api/admin/comments?id=ID`, `POST /api/admin/breaking-news`, `POST /api/admin/cover`.

## Release status

A successful GitHub validation run is not an end-to-end deployment test. Do not label the magazine fully operational until the isolated Worker/D1 setup and browser acceptance tests above have passed. Do not merge to `main`, change production bindings, or deploy production without the owner's explicit approval.
