# ANRSH PRESSE — rollout notes

This is a separate project from ANRSH DIGITAL. Never reuse DIGITAL Worker, D1, secrets, or bindings.

## Current code
- `worker.js`: editorial API, one-time admin bootstrap, PBKDF2 password hashing, session cookie, CSRF checks, moderation and public approved feeds.
- `index.html`: ANRSH MAGAZINE homepage, Arabic/French/English selector, official phone/WhatsApp contact, navigation to contribution, membership, editorial portal and first issue, PWA registration.\n- `issue-01.html`: archived first issue, preserved from the magazine archive.\n- `assets/anrsh-logo.jpg`: emblem cropped from the archived official ANRSH invitation and used in the homepage/PWA.
- `contribute.html`: article/announcement submission, up to four article images, optional author portrait. It checks `/api/health` and disables image inputs if storage is not configured; text-only submissions remain available.
- `editor.html`: editor-in-chief login, review of submissions with attached images and author portrait, approve/reject, comments, breaking news and weekly cover metadata.
- `membership.html`: printable application form with retiree/widow/rights-holder classification and the four required documents.
- `migrations/0002_editorial.sql`: contributor fields, editor sessions, cover records and login attempt records.
- `migrations/0003_author_portrait.sql`: optional author portrait URL field.

## Required isolated setup — not performed
1. Create a separate D1 database for ANRSH PRESSE.
2. Apply `schema.sql`.
3. Apply `migrations/0002_editorial.sql` once.
4. Apply `migrations/0003_author_portrait.sql` once, after 0002.
5. Create a dedicated Worker and bind the D1 database as `DB`.
6. Set `ALLOWED_ORIGIN` to the exact published magazine origin and set a long random `VISITOR_PEPPER`.
7. Set a long random `EDITOR_BOOTSTRAP_TOKEN`. Never store secrets in the repository.
8. Optional email alerts require `RESEND_API_KEY` and `RESEND_FROM`.
9. The editor account is created once through `POST /api/admin/setup`, using the bootstrap token, the configured editor email and a unique password of at least 14 characters. Remove the bootstrap secret immediately after successful setup.

## Image storage
Article images and optional author portraits require an R2 bucket binding named `MEDIA_BUCKET`. No bucket has been created or billed. Without it, the contribution page disables image selection and still accepts text-only submissions. Do not enable paid services without the account owner's approval.

## Important browser-session deployment constraint
The editor uses credentialed requests and a secure session cookie. If the magazine page and Worker are hosted on unrelated sites (for example, GitHub Pages and workers.dev), browser third-party-cookie restrictions can block the session cookie even when CORS is configured. Before release, host the API behind the same site/origin as the magazine (for example, a same-origin proxy) or complete a real browser acceptance test in supported browsers. Do not weaken the session security as a workaround.

## Cover and editorial policy
The cover API saves office name, wilaya, image URL and up to six headlines. The editor can upload a cover image to the private media bucket when `MEDIA_BUCKET` is configured, or use an already-hosted trusted image URL. New articles and comments remain pending until approved. Breaking news is published only through the editor-in-chief account.

## API routes
Public: `GET /api/health`, `POST /api/visit`, `GET /api/stats`, `GET /api/articles?lang=ar|fr|en`, `GET /api/breaking-news`, `GET /api/comments`, `POST /api/comments`, `GET /api/cover`, `POST /api/submissions`.
Admin: `POST /api/admin/setup`, `POST /api/admin/login`, `GET /api/admin/me`, `POST /api/admin/logout`, `GET /api/admin/submissions`, `PATCH /api/admin/articles?id=ID`, `GET /api/admin/comments`, `PATCH /api/admin/comments?id=ID`, `POST /api/admin/breaking-news`, `POST /api/admin/cover`.

## Release status
No Worker deployment, D1 migration, editor bootstrap, email configuration, R2 provisioning or live end-to-end acceptance test has been performed. This branch is prepared for isolated testing; it is not approved for production handover yet.
