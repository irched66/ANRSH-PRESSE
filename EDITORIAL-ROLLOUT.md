# ANRSH PRESSE — rollout notes
Separate project from ANRSH DIGITAL. Never reuse DIGITAL Worker, D1, secrets, or bindings.

## Files
- worker.js: editorial API, one-time admin bootstrap, hashed PBKDF2 password, HttpOnly Secure SameSite=Strict session, CSRF check, moderation, approved public feeds.
- migrations/0002_editorial.sql: one-time D1 migration.
- contribute.html: public article/announcement submission with multiple image selection.
- editor.html: editor-in-chief review UI.
- membership.html: printable membership form only.

## Deployment prerequisites (not done by this code change)
1. Deploy worker.js only to the dedicated ANRSH PRESSE Worker.
2. Bind the separate ANRSH PRESSE D1 database as DB.
3. Apply migrations/0002_editorial.sql once to that D1 database after backup.
4. Apply `migrations/0003_author_portrait.sql` once, after `0002_editorial.sql`, to the same separate D1 database.\n5. Set ALLOWED_ORIGIN to exact Pages origin(s).
5. Set EDITOR_BOOTSTRAP_TOKEN to a high-entropy secret. POST /api/admin/setup once with that token, email anrsh1994@gmail.com and a unique password >=14 characters. Remove the bootstrap secret after successful setup. Never commit secrets/passwords.
7. Optional email alert: configure RESEND_API_KEY and RESEND_FROM.
8. Multiple image upload requires an R2 bucket binding named MEDIA_BUCKET. Until configured, image submissions are rejected with a clear message. No R2 bucket has been created or charged for by this change.
9. No deployment, D1 migration, admin setup, email configuration or live acceptance test has been performed.

## API
Public: GET /api/health, GET /api/articles?lang=ar|fr|en, GET /api/breaking-news, GET /api/comments, GET /api/cover, POST /api/submissions, POST /api/comments.
Admin: POST /api/admin/setup (one time), POST /api/admin/login, GET /api/admin/me, POST /api/admin/logout, GET /api/admin/submissions, PATCH /api/admin/articles?id=ID, GET /api/admin/comments, PATCH /api/admin/comments?id=ID, POST /api/admin/breaking-news, POST /api/admin/cover.

## Acceptance gaps
- Public pages need integration into the existing homepage navigation.
- The cover endpoint stores office name, wilaya, headlines and image URL; cover image upload itself is not included.
- Article images and optional contributor portraits require the `MEDIA_BUCKET` R2 binding; the UI checks whether it is configured and text-only submissions remain available. No bucket is provisioned.
- The membership checklist omits the previously mentioned Sonatrach contribution document pending exact formal name/confirmation.
- Migration must be applied before new Worker routes work against the existing D1 schema.