// Same-origin proxy for the ANRSH PRESSE API.
// The browser talks only to the Pages origin; the HttpOnly session cookie
// therefore remains first-party and is forwarded server-to-server to the Worker.
export async function onRequest({ request, env }) {
  const workerOrigin = (env.ANRSH_WORKER_ORIGIN || "https://anrsh-presse-api.irched2521.workers.dev").replace(/\/$/, "");
  const backendOrigin = env.ANRSH_BACKEND_ORIGIN || "https://irched66.github.io";
  const incoming = new URL(request.url);
  const target = workerOrigin + incoming.pathname + incoming.search;
  const headers = new Headers(request.headers);
  headers.set("Origin", backendOrigin);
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
  // CORS is not needed on this same-origin response. Keep Set-Cookie intact.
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
