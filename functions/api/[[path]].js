// Same-origin proxy for the ANRSH PRESSE API.
// Browser requests stay on the Pages origin, so the editor session cookie is
// first-party. The proxy calls the Worker server-to-server; do not forge a
// browser Origin header here. Worker CORS is irrelevant on this private hop,
// and the Pages response below strips CORS headers before returning to browser.
export async function onRequest({ request, env }) {
  const workerOrigin = (env.ANRSH_WORKER_ORIGIN || "https://anrsh-presse-api.irched2521.workers.dev").replace(/\/$/, "");
  const incoming = new URL(request.url);
  const target = workerOrigin + incoming.pathname + incoming.search;
  const headers = new Headers(request.headers);
  headers.delete("origin");
  headers.delete("host");
  headers.delete("content-length");

  const init = {
    method: request.method,
    headers,
    redirect: "manual"
  };
  if (request.method !== "GET" && request.method !== "HEAD") init.body = request.body;

  const upstream = await fetch(target, init);
  const responseHeaders = new Headers(upstream.headers);
  responseHeaders.delete("access-control-allow-origin");
  responseHeaders.delete("access-control-allow-credentials");
  responseHeaders.delete("access-control-expose-headers");
  responseHeaders.delete("vary");

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders
  });
}
