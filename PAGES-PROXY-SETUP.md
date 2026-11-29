# ANRSH MAGAZINE — same-origin API proxy

The Cloudflare Pages Function at `functions/api/[[path]].js` forwards `/api/*` requests to the separate ANRSH PRESSE Worker.

## Why this proxy exists
The editorial session cookie is HttpOnly, Secure and SameSite=Strict. Direct browser requests from a Pages/GitHub Pages site to a separate `workers.dev` domain are cross-site and may lose the cookie. The proxy keeps browser requests on the magazine's own origin and forwards the cookie server-to-server. Do not weaken the cookie or move the session token into localStorage.

## Worker configuration
- Keep the Worker separate from ANRSH DIGITAL.
- Set `ALLOWED_ORIGIN` to include `https://irched66.github.io`, because the proxy sends this allowed Origin to the Worker by default.
- If a different already-authorized origin is required, set the Pages environment variable `ANRSH_BACKEND_ORIGIN` to that exact origin.
- Optional: set `ANRSH_WORKER_ORIGIN` to the Worker origin. The default is `https://anrsh-presse-api.irched2521.workers.dev`.
- Do not put secrets in Pages variables exposed to browser code. The two proxy variables above are origins, not secrets.

## Validation still required
1. Confirm the Pages preview deployment includes the Function (not just static assets).
2. Confirm `GET /api/health` through the Pages preview returns the ANRSH PRESSE service response.
3. Create a separate test D1 and apply `schema.sql`, `migrations/0002_editorial.sql`, then `migrations/0003_author_portrait.sql`.
4. Configure `DB`, `ALLOWED_ORIGIN`, `EDITOR_BOOTSTRAP_TOKEN`, and `VISITOR_PEPPER` on a dedicated staging Worker.
5. Confirm the cookie is set on the Pages origin and survives a page refresh; verify CSRF rejection without the token.
6. Image acceptance requires a dedicated `MEDIA_BUCKET` R2 binding. Do not enable paid storage without the owner's approval.

This proxy code does not deploy or configure the Worker, create D1/R2 resources, initialize the editor account, or prove end-to-end acceptance.
