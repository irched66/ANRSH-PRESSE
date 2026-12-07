# ANRSH PRESSE — Cloudflare deployment checklist

This guide is for deploying the existing project. It does not create, reset, or delete the D1 database.

## Current Worker contract

The Worker in `worker.js` expects a D1 binding named `DB`. It also uses:

- `ALLOWED_ORIGIN`: comma-separated exact website origins allowed by CORS. Include the published GitHub Pages origin, for example `https://irched66.github.io` (no path).
- `EDITOR_BOOTSTRAP_TOKEN`: a long random secret used only for the one-time first editor bootstrap route.
- `VISITOR_PEPPER`: optional secret used to hash visitor identifiers.
- `AI`: optional Cloudflare Workers AI binding used as the final assistant provider. The assistant can also use one configured provider secret (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, or `GEMINI_API_KEY`); a Cloudflare AI binding must not block those providers.

Never put secrets in GitHub files, HTML, or public JavaScript.

## Before deployment

1. In Cloudflare, open the existing D1 database `anrsh_presse`. Do not create a replacement database.
2. Inspect the existing tables and columns first.
3. Compare them with `schema.sql`. The statements use `CREATE TABLE IF NOT EXISTS`, but this does not add missing columns to tables that already exist.
4. Back up/export the existing database before applying any migration.
5. Apply only the missing table/index creation statements from `schema.sql`; do not drop tables or delete rows.
6. In the Worker settings, bind the existing D1 database to the variable name `DB`.
7. Set the environment variables/secrets listed above. Restrict `ALLOWED_ORIGIN` to the actual published site origin(s).

## Deploy and verify

1. Deploy the repository's current `worker.js` to the existing Worker service `anrsh-presse-api`.
2. The Worker safely creates the additive `uploaded_videos` table/index on first use; `schema.sql` also includes it for fresh or manually migrated databases.
3. Direct video uploads are optional and require the existing Supabase Storage bucket `anrsh-presse-videos` plus `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Without those secrets, article publishing and the rest of the magazine should still work; video upload reports that storage is not configured.
4. Test `GET /api/health`.
5. Test `GET /api/articles?lang=ar`, `?lang=fr`, and `?lang=en`.
6. Test `GET /api/breaking-news?lang=ar`, `?lang=fr`, and `?lang=en`.
7. Confirm the public routes return valid JSON and do not expose unpublished articles or inactive breaking news.
8. Only after the DB schema and Worker are verified, use the one-time `POST /api/admin/bootstrap` endpoint with the `X-Bootstrap-Token` header to create the first editor-in-chief. Use a unique strong password of at least 12 characters. Do not share the token or password in chat or commit them to GitHub.
9. Verify login, `GET /api/admin/me`, article submission, chief-editor approval, breaking-news moderation, and comment moderation.

## Important safeguards

- Do not run `DROP TABLE`, `DROP DATABASE`, or a destructive reset.
- Do not create a second D1 database to work around access problems.
- Do not claim the live deployment is complete until the live endpoints and editorial workflow pass the tests above.
- The GitHub Pages frontend can be updated independently, but editorial publishing requires the Cloudflare Worker and existing D1 database to be deployed and tested.
