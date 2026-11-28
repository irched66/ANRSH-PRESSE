const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff"
};

function response(data, status = 200, origin = "") {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...JSON_HEADERS,
      "access-control-allow-origin": origin,
      "vary": "Origin"
    }
  });
}

function allowedOrigin(request, env) {
  const origin = request.headers.get("Origin");
  if (!origin) return "";
  const allowed = (env.ALLOWED_ORIGIN || "").split(",").map(x => x.trim()).filter(Boolean);
  return allowed.includes(origin) ? origin : null;
}

async function sha256(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

export default {
  async fetch(request, env) {
    const origin = allowedOrigin(request, env);
    if (origin === null) return response({ error: "Origin not allowed" }, 403);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": origin,
          "access-control-allow-methods": "GET, POST, OPTIONS",
          "access-control-allow-headers": "Content-Type",
          "access-control-max-age": "86400",
          "vary": "Origin"
        }
      });
    }

    if (!env.DB) return response({ error: "Database binding DB is missing" }, 503, origin);

    const url = new URL(request.url);
    try {
      if (url.pathname === "/api/health" && request.method === "GET") {
        return response({ ok: true, service: "ANRSH PRESSE API" }, 200, origin);
      }

      if (url.pathname === "/api/visit" && request.method === "POST") {
        const payload = await request.json();
        const visitorId = clean(payload.visitorId, 100);
        if (!/^[a-zA-Z0-9_-]{16,100}$/.test(visitorId)) {
          return response({ error: "Invalid visitor identifier" }, 400, origin);
        }
        const day = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Africa/Algiers", year: "numeric", month: "2-digit", day: "2-digit"
        }).format(new Date());
        const visitorHash = await sha256(visitorId + (env.VISITOR_PEPPER || ""));
        await env.DB.prepare(
          "INSERT OR IGNORE INTO visits (visit_date, visitor_hash) VALUES (?, ?)"
        ).bind(day, visitorHash).run();
        return response({ ok: true }, 200, origin);
      }

      if (url.pathname === "/api/stats" && request.method === "GET") {
        const day = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Africa/Algiers", year: "numeric", month: "2-digit", day: "2-digit"
        }).format(new Date());
        const [total, today] = await Promise.all([
          env.DB.prepare("SELECT COUNT(*) AS n FROM visits").first(),
          env.DB.prepare("SELECT COUNT(*) AS n FROM visits WHERE visit_date = ?").bind(day).first()
        ]);
        return response({ total: total?.n || 0, today: today?.n || 0 }, 200, origin);
      }

      if (url.pathname === "/api/comments" && request.method === "GET") {
        const rows = await env.DB.prepare(
          "SELECT id, full_name, body, created_at FROM comments WHERE status = 'approved' ORDER BY created_at DESC LIMIT 100"
        ).all();
        return response({ comments: rows.results || [] }, 200, origin);
      }

      if (url.pathname === "/api/comments" && request.method === "POST") {
        const payload = await request.json();
        const fullName = clean(payload.fullName, 100);
        const email = clean(payload.email, 254).toLowerCase();
        const body = clean(payload.body, 2000);
        if (fullName.length < 3 || !validEmail(email) || body.length < 3) {
          return response({ error: "يرجى إدخال الاسم واللقب والبريد الإلكتروني وتعليق صحيح." }, 400, origin);
        }
        await env.DB.prepare(
          "INSERT INTO comments (full_name, email, body, status) VALUES (?, ?, ?, 'pending')"
        ).bind(fullName, email, body).run();
        return response({
          ok: true,
          message: "تم استلام تعليقك، وسيظهر بعد مراجعة هيئة التحرير."
        }, 201, origin);
      }

      return response({ error: "المسار غير موجود" }, 404, origin);
    } catch (error) {
      return response({ error: "حدث خطأ داخلي في الخدمة" }, 500, origin);
    }
  }
};
