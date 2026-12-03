// Same-origin proxy for the ANRSH PRESSE API.
// The Worker origin MUST be configured per Pages environment. Never fall back
// to the production Worker: a preview deployment must not touch production D1.
export async function onRequest({ request, env }) {
  const configuredOrigin = (env.ANRSH_WORKER_ORIGIN || "").trim();
  if (!configuredOrigin) {
    return Response.json(
      { error: "ANRSH PRESSE API is not configured for this deployment. Set ANRSH_WORKER_ORIGIN to the dedicated test Worker for preview deployments." },
      { status: 503, headers: { "cache-control": "no-store" } }
    );
  }

  let workerOrigin;
  try {
    const parsed = new URL(configuredOrigin);
    if (parsed.protocol !== "https:" || parsed.pathname !== "/" || parsed.search || parsed.hash) {
      throw new Error("Invalid Worker origin");
    }
    workerOrigin = parsed.origin;
  } catch {
    return Response.json(
      { error: "Invalid ANRSH_WORKER_ORIGIN. Use an HTTPS Worker origin without a path." },
      { status: 500, headers: { "cache-control": "no-store" } }
    );
  }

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
