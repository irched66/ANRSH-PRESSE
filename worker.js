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
  const allowed = [...new Set(["https://anrsh-presse.pages.dev", "https://anrsh-magazine.pages.dev", "https://irched66.github.io", ...(env.ALLOWED_ORIGIN || "").split(",").map(x => x.trim()).filter(Boolean)])];
  // Allow only genuine Cloudflare Pages preview hostnames for this exact project.
  // This keeps preview deployments functional without opening CORS to arbitrary origins.
  const isProjectPreview = /^https:\/\/[a-z0-9-]+\.anrsh-presse\.pages\.dev$/i.test(origin);
  return allowed.includes(origin) || isProjectPreview ? origin : null;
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



function constantTimeEqual(a,b){if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
function toBase64Url(bytes){let s="";for(const b of bytes)s+=String.fromCharCode(b);return btoa(s).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");}
function fromBase64Url(s){const b=s.replace(/-/g,"+").replace(/_/g,"/");return Uint8Array.from(atob(b+"=".repeat((4-b.length%4)%4)),c=>c.charCodeAt(0));}
async function hashPassword(password,saltText,iterations=100000){const salt=saltText||toBase64Url(crypto.getRandomValues(new Uint8Array(16)));const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:fromBase64Url(salt),iterations,hash:"SHA-256"},key,256);return "pbkdf2$"+iterations+"$"+salt+"$"+toBase64Url(new Uint8Array(bits));}
async function verifyPassword(password,stored){const p=String(stored||"").split("$");const iterations=Number(p[1]);if(p.length!==4||p[0]!=="pbkdf2"||![100000,150000].includes(iterations))return false;return constantTimeEqual(await hashPassword(password,p[2],iterations),stored);}
async function createSession(db,editorId){const token=toBase64Url(crypto.getRandomValues(new Uint8Array(32)));const expires=new Date(Date.now()+8*60*60*1000).toISOString();await db.prepare("INSERT INTO editor_sessions (editor_id,token_hash,expires_at) VALUES (?,?,?)").bind(editorId,await sha256(token),expires).run();return {token,expiresAt:expires};}
async function requireEditor(request,db){const m=(request.headers.get("Authorization")||"").match(/^Bearer ([A-Za-z0-9_-]{40,})$/);if(!m)return null;return await db.prepare("SELECT e.id,e.email,e.role,e.must_change_password FROM editor_sessions s JOIN editors e ON e.id=s.editor_id WHERE s.token_hash=? AND datetime(s.expires_at)>datetime('now') AND e.is_active=1").bind(await sha256(m[1])).first();}
function isChief(editor){return !!editor&&editor.role==="editor_in_chief";}
async function jsonBody(request){try{return await request.json();}catch(_){return null;}}

async function tableColumns(db, table) {
  const rows = await db.prepare(`PRAGMA table_info("${table}")`).all();
  return new Set((rows.results || []).map(row => row.name));
}

async function ensureArticleImagesTable(db) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS article_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_id INTEGER NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    alt_text TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0
  )`).run();
  const columns = await tableColumns(db, "article_images");
  // Add missing legacy columns without dropping or rewriting existing media rows.
  if (!columns.has("article_id")) await db.prepare("ALTER TABLE article_images ADD COLUMN article_id INTEGER").run();
  if (!columns.has("image_url")) await db.prepare("ALTER TABLE article_images ADD COLUMN image_url TEXT").run();
  if (!columns.has("alt_text")) await db.prepare("ALTER TABLE article_images ADD COLUMN alt_text TEXT").run();
  if (!columns.has("sort_order")) await db.prepare("ALTER TABLE article_images ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0").run();
}

async function ensureArticleViewsTable(db) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS article_views (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_id INTEGER NOT NULL,
    viewed_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`).run();
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_article_views_article_date ON article_views(article_id, viewed_at)").run();
}

async function ensureVideoTable(db) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS uploaded_videos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    object_key TEXT NOT NULL UNIQUE,
    file_name TEXT NOT NULL,
    content_type TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    title_ar TEXT NOT NULL,
    title_fr TEXT,
    title_en TEXT,
    description_ar TEXT,
    description_fr TEXT,
    description_en TEXT,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft','pending','published','rejected')),
    created_by INTEGER,
    published_at TEXT,
    removed_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`).run();
  const videoColumns = await tableColumns(db, 'uploaded_videos');
  if (!videoColumns.has('removed_at')) await db.prepare('ALTER TABLE uploaded_videos ADD COLUMN removed_at TEXT').run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_uploaded_videos_public ON uploaded_videos(status, created_at DESC)').run();
}

async function ensureAdvertisementsTable(db) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS advertisements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title_ar TEXT NOT NULL,
    title_fr TEXT,
    title_en TEXT,
    body_ar TEXT NOT NULL,
    body_fr TEXT,
    body_en TEXT,
    image_url TEXT NOT NULL,
    phone TEXT,
    link TEXT,
    starts_at TEXT,
    ends_at TEXT,
    is_active INTEGER NOT NULL DEFAULT 0,
    created_by INTEGER,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`).run();
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_advertisements_public ON advertisements(is_active, starts_at, ends_at, created_at DESC)").run();
}

async function insertAvailable(db, table, values) {
  const columns = await tableColumns(db, table);
  const entries = Object.entries(values).filter(([name]) => columns.has(name));
  if (!entries.length) throw new Error("No compatible columns found for " + table);
  const names = entries.map(([name]) => `"${name}"`).join(",");
  const placeholders = entries.map(() => "?").join(",");
  return db.prepare(`INSERT INTO "${table}" (${names}) VALUES (${placeholders})`)
    .bind(...entries.map(([, value]) => value)).run();
}

function chooseColumn(columns, candidates) {
  return candidates.find(name => columns.has(name)) || null;
}

async function publicArticles(db, language, includeAllImages = false) {
  const columns = await tableColumns(db, "articles");
  const statusCol = chooseColumn(columns, ["status", "publication_status"]);
  const orderCol = chooseColumn(columns, ["published_at", "published_on", "created_at", "id"]);
  if (!columns.size) return [];
  const order = orderCol ? ` ORDER BY "${orderCol}" DESC` : "";
  const publicationFilter = statusCol
    ? ` WHERE LOWER(COALESCE("${statusCol}",'')) IN ('published','approved','active')`
    : "";
  const rows = await db.prepare(
    `SELECT * FROM articles${publicationFilter}${order} LIMIT 100`
  ).all();
  const articles = rows.results || [];
  const ids = articles.map(row => Number(row.id)).filter(Number.isInteger);
  let imagesByArticle = {};
  if (ids.length) {
    try {
      const imageColumns = await tableColumns(db, "article_images");
      if (imageColumns.has("article_id") && imageColumns.has("image_url")) {
        const orderColImages = chooseColumn(imageColumns, ["sort_order", "id"]);
        const placeholders = ids.map(() => "?").join(",");
        const orderImages = orderColImages ? ` ORDER BY "${orderColImages}" ASC` : "";
        const altColumn = imageColumns.has("alt_text") ? '"alt_text"' : "'' AS alt_text";
        const imageRows = await db.prepare(
          `SELECT article_id, image_url, ${altColumn} FROM article_images WHERE article_id IN (${placeholders})${orderImages}`
        ).bind(...ids).all();
        for (const image of (imageRows.results || [])) {
          if (!imagesByArticle[image.article_id]) imagesByArticle[image.article_id] = [];
          imagesByArticle[image.article_id].push({
            url: image.image_url,
            alt: image.alt_text || ""
          });
        }
      }
    } catch (_) {
      imagesByArticle = {};
    }
  }
  // Hide duplicate cards without deleting or changing any stored article or media.
  const seenIds = new Set();
  const seenTitles = new Set();
  const unique = [];
  for (const row of articles) {
    const id = String(row.id ?? "");
    const titleKey = [row.title_ar, row.title_fr, row.title_en, row.title, row.headline]
      .map(value => String(value || "").normalize("NFKC").toLocaleLowerCase()
        .replace(/[\\s\\p{P}\\p{S}]+/gu, " ").trim())
      .filter(Boolean)
      .sort()
      .join("|");
    if ((id && seenIds.has(id)) || (titleKey && seenTitles.has(titleKey))) continue;
    if (id) seenIds.add(id);
    if (titleKey) seenTitles.add(titleKey);
    unique.push(row);
  }
  return unique.map(row => {
    const allImages = imagesByArticle[row.id] || [];
    // Return a cover image with each article; return every stored image for gallery=1.
    const images = allImages.slice(0, includeAllImages ? allImages.length : 1);
    const translatedTitle = language === "ar"
      ? (row.title_ar || row.title || row.headline || "")
      : (row["title_" + language] || "");
    const translatedBody = language === "ar"
      ? (row.body_ar || row.content_ar || row.content || row.body || row.excerpt || row.summary || "")
      : (row["body_" + language] || row["content_" + language] || "");
    const translationMissing = language !== "ar" && (!translatedTitle || !translatedBody);
    const safeBody = translatedBody || (language === "fr"
      ? "Texte français indisponible pour cet article."
      : language === "en" ? "English text is unavailable for this article." : "");
    return {
      ...row,
      // Never leak Arabic legacy fields into a French or English response.
      title: translatedTitle || (language === "fr"
        ? "Traduction française indisponible"
        : language === "en" ? "English translation unavailable" : ""),
      title_ar: language === "ar" ? row.title_ar : "",
      body_ar: language === "ar" ? row.body_ar : "",
      content: safeBody,
      body: language === "ar" ? (row.body || "") : "",
      excerpt: language === "ar" ? (row.excerpt || "") : "",
      summary: language === "ar" ? (row.summary || "") : "",
      headline: language === "ar" ? (row.headline || "") : "",
      translation_missing: translationMissing,
      images,
      image_url: images[0]?.url || row.image_url || row.image || null
    };
  });
}

async function publicBreakingNews(db, language) {
  const columns = await tableColumns(db, "breaking_news");
  if (!columns.size) return [];
  const activeCol = chooseColumn(columns, ["is_active", "active"]);
  const statusCol = chooseColumn(columns, ["status", "publication_status"]);
  let where = "";
  if (activeCol) where = ` WHERE "${activeCol}" = 1`;
  else if (statusCol) where = ` WHERE "${statusCol}" IN ('published','approved','active')`;
  else return [];
  const orderCol = chooseColumn(columns, ["created_at", "id"]);
  const order = orderCol ? ` ORDER BY "${orderCol}" DESC` : "";
  const rows = await db.prepare(
    `SELECT * FROM breaking_news${where}${order} LIMIT 20`
  ).all();
  return (rows.results || []).map(row => ({
    ...row,
    text: row["text_" + language] || row.text || row.content || row.title || row.text_ar || ""
  })).filter(row => row.text);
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
          "access-control-allow-methods": "GET, POST, PATCH, DELETE, OPTIONS",
          "access-control-allow-headers": "Content-Type, Authorization, X-Bootstrap-Token",
          "access-control-max-age": "86400",
          "vary": "Origin"
        }
      });
    }

    if (!env.DB) return response({ error: "Database binding DB is missing" }, 503, origin);

    const url = new URL(request.url);
    try {
      if (url.pathname === "/api/archive-audit" && request.method === "GET") {
        // Read-only aggregate audit: never exposes article text, image payloads, or personal data.
        const articleColumns = await tableColumns(env.DB, "articles");
        const statusColumn = chooseColumn(articleColumns, ["status", "publication_status"]);
        const statusCounts = statusColumn
          ? await env.DB.prepare(`SELECT COALESCE(NULLIF(LOWER("${statusColumn}"),''),'(empty)') AS status, COUNT(*) AS total FROM articles GROUP BY COALESCE(NULLIF(LOWER("${statusColumn}"),''),'(empty)') ORDER BY total DESC`).all()
          : null;
        const articleTotal = await env.DB.prepare("SELECT COUNT(*) AS total FROM articles").first();
        const imageColumns = await tableColumns(env.DB, "article_images");
        const imageTotal = imageColumns.size
          ? await env.DB.prepare("SELECT COUNT(*) AS total FROM article_images").first()
          : { total: 0 };
        const linkedImages = imageColumns.has("article_id")
          ? await env.DB.prepare("SELECT COUNT(*) AS total FROM article_images i INNER JOIN articles a ON a.id=i.article_id").first()
          : { total: 0 };
        const publicCount = statusColumn
          ? await env.DB.prepare(`SELECT COUNT(*) AS total FROM articles WHERE LOWER(COALESCE("${statusColumn}",'')) IN ('published','approved','active')`).first()
          : articleTotal;
        const publicImages = imageColumns.has("article_id") && statusColumn
          ? await env.DB.prepare(`SELECT COUNT(*) AS total FROM article_images i INNER JOIN articles a ON a.id=i.article_id WHERE LOWER(COALESCE(a."${statusColumn}",'')) IN ('published','approved','active')`).first()
          : { total: null };
        return response({
          ok: true,
          read_only: true,
          database_unchanged: true,
          articles: {
            total: articleTotal?.total || 0,
            public_by_current_filter: publicCount?.total || 0,
            by_status: statusCounts?.results || []
          },
          images: {
            total: imageTotal?.total || 0,
            attached_to_articles: linkedImages?.total || 0,
            attached_to_public_articles: publicImages?.total ?? null
          }
        }, 200, origin);
      }

      if (url.pathname === "/api/health" && request.method === "GET") {
        const [articles, breaking, editors] = await Promise.all([
          env.DB.prepare("SELECT COUNT(*) AS n FROM articles").first(),
          env.DB.prepare("SELECT COUNT(*) AS n FROM breaking_news").first(),
          env.DB.prepare("SELECT COUNT(*) AS n FROM editors").first()
        ]);
        return response({
          ok: true,
          service: "ANRSH PRESSE API",
          database: "connected",
          counts: {
            articles: articles?.n || 0,
            breaking_news: breaking?.n || 0,
            editors: editors?.n || 0
          },
          // Deployment fingerprint: lets us confirm the exact Worker revision serving production.
          version: env.BUILD_SHA || "unversioned",
          time: new Date().toISOString()
        }, 200, origin);
      }


      if (url.pathname === "/api/ai/ask" && request.method === "POST") {
        const payload = await jsonBody(request);
        const question = clean(payload?.question, 1800);
        const requested = clean(payload?.language, 2).toLowerCase();
        const language = ["ar","fr","en"].includes(requested) ? requested : "ar";
        if (question.length < 2) return response({error: language==="fr"?"Veuillez saisir une question.":language==="en"?"Please enter a question.":"يرجى كتابة السؤال."},400,origin);
        const words = question.toLocaleLowerCase().split(/[\s،؛,.!?؟]+/).filter(x=>x.length>2).slice(0,12);
        let articles = [];
        try { articles = await publicArticles(env.DB, language); } catch (_) {}
        const relevant = articles.map(a => {
          const title = clean(a.title,300), body = clean(a.content,3500);
          const hay = (title+" "+body).toLocaleLowerCase();
          return {title,body,score:words.reduce((n,w)=>n+(hay.includes(w)?1:0),0)};
        }).filter(a=>a.score>0).sort((a,b)=>b.score-a.score).slice(0,6);
        const membership = {
          ar: "الانخراط: يشترط أن يكون طالب الانخراط من متقاعدي سوناطراك. الملف: نسخة من قرار الإحالة على التقاعد المسلّم من سوناطراك، صورتان شمسيتان، نسخة من بطاقة التعريف الوطنية، ملء استمارة الانخراط، والاشتراك السنوي 500 دج. للاستفسار: anrsh1994@gmail.com أو الهاتف والواتساب 0657709457. مرحباً بك.",
          fr: "Adhésion: réservée aux retraités de Sonatrach. Dossier: copie de la décision de mise à la retraite délivrée par Sonatrach, deux photos, copie de la carte nationale d'identité, formulaire rempli et cotisation annuelle de 500 DA. Contact: anrsh1994@gmail.com ou téléphone/WhatsApp 0657709457.",
          en: "Membership: for Sonatrach retirees. Required: copy of Sonatrach retirement decision, two passport photos, copy of national ID, completed membership form, and annual fee of 500 DZD. Contact: anrsh1994@gmail.com or phone/WhatsApp 0657709457."
        };
        const sys = {
          ar: "أنت ANRSH AI، المساعد الرسمي لمجلة الجمعية الوطنية لمتقاعدي سوناطراك. أجب بالعربية الواضحة. أجب مباشرة وبأدب عن الأسئلة العامة، واستفد من سياق المقالات المعتمدة. اعتبر معلومات الانخراط التالية مرجعاً رسمياً ولا تغيّرها: "+membership.ar+" لا تخترع قوانين أو أرقاماً أو عناوين أو قرارات أو خدمات. إذا كان السؤال يتطلب معلومة حديثة أو إدارية غير موجودة في السياق، وضّح أنك لا تملك تأكيداً ووجّه إلى الجمعية عبر البريد أو الهاتف أعلاه. ميّز بين المعلومات الرسمية والمعلومات العامة. لا تدّع أنك تمثل الإدارة أو تتخذ قرارات.",
          fr: "Vous êtes ANRSH AI, assistant de la revue de l'Association nationale des retraités de Sonatrach. Répondez en français clair. Utilisez les articles fournis. Référence officielle d'adhésion: "+membership.fr+" N'inventez jamais de lois, numéros, adresses ou décisions. Si une information administrative n'est pas confirmée dans le contexte, dites-le et orientez vers l'association. Distinguez les informations officielles des explications générales.",
          en: "You are ANRSH AI, assistant for the National Association of Sonatrach Retirees magazine. Answer clearly in English. Use the supplied magazine articles. Official membership reference: "+membership.en+" Never invent laws, phone numbers, addresses or administrative decisions. If administrative information is not confirmed by context, say so and refer the user to the association. Distinguish official information from general guidance."
        }[language];
        const articleContext = relevant.map((a,i)=>"["+(i+1)+"] "+a.title+"\\n"+a.body).join("\\n\\n").slice(0,11000);
        const history = Array.isArray(payload?.history) ? payload.history.slice(-6).filter(m=>m&&["user","assistant"].includes(m.role)).map(m=>({role:m.role,content:clean(m.content,1200)})) : [];
        const messages = [{role:"system",content:sys+"\\n\\nمقتطفات ذات صلة من المجلة (قد تكون فارغة):\\n"+articleContext},...history,{role:"user",content:question}];
        const extractText = (data) => clean(
          data?.choices?.[0]?.message?.content ||
          data?.content?.filter?.(x=>x.type==="text").map(x=>x.text).join("\\n") ||
          data?.candidates?.[0]?.content?.parts?.map(x=>x.text||"").join("\\n") ||
          data?.response || data?.result?.response || "", 7000
        );
        const providerErrors = [];
        const tryProvider = async (name, run) => {
          try {
            const answer = await run();
            if (answer && answer.length > 2) return answer;
            providerErrors.push(name+": empty response");
          } catch (e) {
            providerErrors.push(name+": "+clean(e?.message||String(e),180));
            console.error("ANRSH_AI_PROVIDER_ERROR",name,e?.message||String(e));
          }
          return "";
        };
        const preferred = clean(payload?.provider,20).toLowerCase();
        const order = preferred==="openai" ? ["openai","claude","gemini"] :
          preferred==="claude" ? ["claude","openai","gemini"] :
          preferred==="gemini" ? ["gemini","openai","claude"] :
          ["openai","claude","gemini"];
        const providerRuns = {
          openai: env.OPENAI_API_KEY ? async () => {
            const r=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"authorization":"Bearer "+env.OPENAI_API_KEY,"content-type":"application/json"},body:JSON.stringify({model:env.OPENAI_MODEL||"gpt-4.1-mini",messages,max_tokens:900,temperature:0.25}),signal:AbortSignal.timeout(22000)});
            if(!r.ok)throw new Error("HTTP "+r.status);return extractText(await r.json());
          } : null,
          claude: env.ANTHROPIC_API_KEY ? async () => {
            const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"x-api-key":env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01","content-type":"application/json"},body:JSON.stringify({model:env.CLAUDE_MODEL||"claude-sonnet-4-5",system:messages[0].content,messages:messages.slice(1),max_tokens:900,temperature:0.25}),signal:AbortSignal.timeout(22000)});
            if(!r.ok)throw new Error("HTTP "+r.status);return extractText(await r.json());
          } : null,
          gemini: env.GEMINI_API_KEY ? async () => {
            const model=env.GEMINI_MODEL||"gemini-2.5-flash";
            const contents=messages.slice(1).map(m=>({role:m.role==="assistant"?"model":"user",parts:[{text:m.content}]}));
            const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model)+":generateContent?key="+encodeURIComponent(env.GEMINI_API_KEY),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({systemInstruction:{parts:[{text:messages[0].content}]},contents,generationConfig:{maxOutputTokens:900,temperature:0.25}}),signal:AbortSignal.timeout(22000)});
            if(!r.ok)throw new Error("HTTP "+r.status);return extractText(await r.json());
          } : null
        };
        for(const name of order){
          if(!providerRuns[name])continue;
          const answer=await tryProvider(name,providerRuns[name]);
          if(answer)return response({ok:true,answer,language,provider:name,sources:relevant.map(a=>a.title).filter(Boolean)},200,origin);
        }
        const fallbackAnswer = env.AI && typeof env.AI.run==="function" ? await tryProvider("Cloudflare",async()=>{
          const result=await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast",{messages,max_tokens:900,temperature:0.25});
          return extractText(result);
        }) : "";
        if(fallbackAnswer) return response({ok:true,answer:fallbackAnswer,language,provider:"cloudflare",sources:relevant.map(a=>a.title).filter(Boolean)},200,origin);
        console.error("ANRSH_AI_ALL_PROVIDERS_FAILED",providerErrors.join(" | "));
        return response({error:language==="fr"?"Le service de réponse est temporairement indisponible. Réessayez plus tard.":language==="en"?"The answer service is temporarily unavailable. Please try again later.":"خدمة الإجابة غير متاحة مؤقتاً. يرجى إعادة المحاولة لاحقاً."},502,origin);
      }

      if(url.pathname==="/api/admin/bootstrap"&&request.method==="POST"){
        const p=await jsonBody(request),secret=request.headers.get("X-Bootstrap-Token")||"";
        const bootstrapSecret=env.EDITOR_BOOTSTRAP_TOKEN||env.ADMIN_PASSWORD||"";
        if(!bootstrapSecret||!constantTimeEqual(secret,bootstrapSecret))return response({error:"غير مصرح."},401,origin);
        const count=await env.DB.prepare("SELECT COUNT(*) AS n FROM editors").first();
        if((count?.n||0)>0)return response({error:"تم إنشاء حساب رئيس التحرير مسبقاً."},409,origin);
        const email=clean(p?.email,254).toLowerCase(),password=typeof p?.password==="string"?p.password:"";
        if(!validEmail(email)||password.length<12)return response({error:"البريد غير صحيح أو كلمة المرور أقصر من 12 حرفاً."},400,origin);
        const ins=await env.DB.prepare("INSERT INTO editors(email,password_hash,role,must_change_password,is_active) VALUES(?,?,'editor_in_chief',0,1)").bind(email,await hashPassword(password)).run();
        const session=await createSession(env.DB,ins.meta.last_row_id);
        return response({ok:true,token:session.token,expiresAt:session.expiresAt,role:"editor_in_chief"},201,origin);
      }
      if(url.pathname==="/api/admin/login"&&request.method==="POST"){
        const p=await jsonBody(request),email=clean(p?.email,254).toLowerCase(),password=typeof p?.password==="string"?p.password:"";
        if(!validEmail(email)||!password)return response({error:"بيانات الدخول غير صحيحة."},400,origin);
        const editor=await env.DB.prepare("SELECT id,email,password_hash,role,must_change_password FROM editors WHERE email=? AND is_active=1").bind(email).first();
        if(!editor||!(await verifyPassword(password,editor.password_hash)))return response({error:"البريد الإلكتروني أو كلمة المرور غير صحيحة."},401,origin);
        // Upgrade a verified legacy 150k hash to the current Cloudflare-safe 100k format.
        if(String(editor.password_hash||"").startsWith("pbkdf2$150000$")){
          await env.DB.prepare("UPDATE editors SET password_hash=? WHERE id=?").bind(await hashPassword(password),editor.id).run();
        }
        const session=await createSession(env.DB,editor.id);
        return response({ok:true,token:session.token,expiresAt:session.expiresAt,role:editor.role,mustChangePassword:!!editor.must_change_password},200,origin);
      }
      if(url.pathname==="/api/admin/me"&&request.method==="GET"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        return response({editor:{id:editor.id,email:editor.email,role:editor.role,mustChangePassword:!!editor.must_change_password}},200,origin);
      }
      if(url.pathname==="/api/admin/logout"&&request.method==="POST"){
        const m=(request.headers.get("Authorization")||"").match(/^Bearer ([A-Za-z0-9_-]{40,})$/);
        if(m)await env.DB.prepare("DELETE FROM editor_sessions WHERE token_hash=?").bind(await sha256(m[1])).run();
        return response({ok:true},200,origin);
      }
      if(url.pathname==="/api/admin/password"&&request.method==="POST"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        const p=await jsonBody(request),password=typeof p?.password==="string"?p.password:"";
        if(password.length<12)return response({error:"كلمة المرور يجب أن تتكون من 12 حرفاً على الأقل."},400,origin);
        await env.DB.prepare("UPDATE editors SET password_hash=?,must_change_password=0 WHERE id=?").bind(await hashPassword(password),editor.id).run();
        return response({ok:true},200,origin);
      }

      if(url.pathname==="/api/admin/overview"&&request.method==="GET"){
        const editor=await requireEditor(request,env.DB);
        if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        if(!isChief(editor))return response({error:"لوحة الإحصائيات من صلاحية رئيس التحرير فقط."},403,origin);
        await ensureVideoTable(env.DB);
        await ensureArticleViewsTable(env.DB);
        const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Algiers",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
        // Match the visits schema used by /api/stats. Older databases may use
        // visitor_id instead of visitor_hash; never alter or migrate visit data here.
        const visitColumns=await tableColumns(env.DB,"visits");
        const visitorColumn=visitColumns.has("visitor_hash")?"visitor_hash":
          visitColumns.has("visitor_id")?"visitor_id":null;
        const visitorCountQuery=visitorColumn
          ? env.DB.prepare("SELECT COUNT(DISTINCT "+visitorColumn+") AS n FROM visits").first()
          : Promise.resolve({n:0});
        const visitorTodayQuery=visitorColumn&&visitColumns.has("visit_date")
          ? env.DB.prepare("SELECT COUNT(*) AS n FROM visits WHERE visit_date=?").bind(day).first()
          : Promise.resolve({n:0});
        const [visitors,visitorsToday,articles,images,videos,comments,views,top,integrity]=await Promise.all([
          visitorCountQuery,
          visitorTodayQuery,
          env.DB.prepare("SELECT COUNT(*) AS total,SUM(CASE WHEN status='published' THEN 1 ELSE 0 END) AS published FROM articles").first(),
          env.DB.prepare("SELECT COUNT(*) AS n FROM article_images").first(),
          env.DB.prepare("SELECT COUNT(*) AS n FROM uploaded_videos").first(),
          env.DB.prepare("SELECT COUNT(*) AS total,SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) AS pending FROM comments").first(),
          env.DB.prepare("SELECT COUNT(*) AS n FROM article_views").first(),
          env.DB.prepare("SELECT a.id,a.title_ar,COUNT(v.id) AS views FROM article_views v JOIN articles a ON a.id=v.article_id WHERE a.status='published' GROUP BY a.id,a.title_ar ORDER BY views DESC,a.id DESC LIMIT 8").all(),
          env.DB.prepare("PRAGMA quick_check").all()
        ]);
        const check=integrity.results?.[0]?.quick_check||"unknown";
        return response({
          visitors:visitors?.n||0,visitors_today:visitorsToday?.n||0,
          articles_total:articles?.total||0,articles_published:articles?.published||0,
          images:images?.n||0,videos:videos?.n||0,
          comments_total:comments?.total||0,comments_pending:comments?.pending||0,
          article_views:views?.n||0,top_articles:top.results||[],
          archive_integrity:check,checked_at:new Date().toISOString(),
          backup_note:"تأكد من إجراء تصدير دوري لقاعدة D1 والاحتفاظ بنسخة خارجية."
        },200,origin);
      }
      if(url.pathname==="/api/admin/videos"&&request.method==="GET"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        await ensureVideoTable(env.DB);
        if(!isChief(editor))return response({error:"إدارة الفيديوهات من صلاحية رئيس التحرير فقط."},403,origin);
        const rows=await env.DB.prepare("SELECT id,file_name,content_type,file_size,title_ar,title_fr,title_en,description_ar,description_fr,description_en,status,removed_at,created_at FROM uploaded_videos ORDER BY created_at DESC LIMIT 100").all();
        return response({videos:rows.results||[]},200,origin);
      }

      if(/^\/api\/admin\/videos\/\d+\/remove$/.test(url.pathname)&&request.method==="POST"){
        const editor=await requireEditor(request,env.DB);
        if(!editor)return response({error:"انتهت جلسة الدخول. أعد تسجيل الدخول ثم حاول مجدداً."},401,origin);
        if(!isChief(editor))return response({error:"إزالة الفيديو متاحة لرئيس التحرير فقط."},403,origin);
        await ensureVideoTable(env.DB);
        const id=Number(url.pathname.split("/")[4]);
        if(!Number.isSafeInteger(id)||id<=0)return response({error:"رقم الفيديو غير صالح."},400,origin);
        const result=await env.DB.prepare("UPDATE uploaded_videos SET removed_at=datetime('now') WHERE id=? AND removed_at IS NULL").bind(id).run();
        if(!result.meta?.changes)return response({error:"لم يتم العثور على الفيديو أو أنه أزيل مسبقاً."},404,origin);
        return response({ok:true,removed:true,id,message:"تمت إزالة الفيديو من النشر مع الاحتفاظ بالملف الأصلي."},200,origin);
      }

            if(/^\/api\/admin\/(?:videos|uploaded-videos)\/\d+$/.test(url.pathname)&&request.method==="DELETE"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        if(!isChief(editor))return response({error:"حذف الفيديو من صلاحية رئيس التحرير فقط."},403,origin);
        await ensureVideoTable(env.DB);
        const id=Number(url.pathname.split("/").pop());
        const result=await env.DB.prepare("UPDATE uploaded_videos SET removed_at=datetime('now') WHERE id=? AND removed_at IS NULL").bind(id).run();
        if(!result.meta?.changes)return response({error:"الفيديو غير موجود أو سبق إزالته."},404,origin);
        return response({ok:true,removed:true,message:"تمت إزالة الفيديو من النشر مع الاحتفاظ بالملف الأصلي."},200,origin);
      }

if(url.pathname==="/api/admin/videos/imagekit-diagnostic"&&request.method==="POST"){
        const editor=await requireEditor(request,env.DB);
        if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        if(!isChief(editor))return response({error:"فحص ImageKit من صلاحية رئيس التحرير فقط."},403,origin);
        const privateKey=String(env.IMAGEKIT_PRIVATE_KEY||"").trim();
        const publicKey=String(env.IMAGEKIT_PUBLIC_KEY||"").trim();
        if(!privateKey.startsWith("private_")||!publicKey.startsWith("public_")){
          return response({ok:false,error:"مفاتيح ImageKit غير مكتملة أو بصيغة غير صحيحة."},503,origin);
        }
        let privateApiOk=false,privateApiStatus=0;
        try{
          const check=await fetch("https://api.imagekit.io/v1/files?limit=1",{
            headers:{Authorization:"Basic "+btoa(privateKey+":")},
            signal:AbortSignal.timeout(10000)
          });
          privateApiStatus=check.status;
          privateApiOk=check.ok;
          await check.body?.cancel();
        }catch(_){}
        let signatureProbeStatus=0,signatureProbeResult="inconclusive",signatureProbeMessage="";
        try{
          const token=crypto.randomUUID(),expire=Math.floor(Date.now()/1000)+1800;
          const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(privateKey),{name:"HMAC",hash:"SHA-1"},false,["sign"]);
          const bytes=new Uint8Array(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(token+expire)));
          const signature=[...bytes].map(b=>b.toString(16).padStart(2,"0")).join("");
          const data=new FormData();
          data.append("token",token);
          data.append("expire",String(expire));
          data.append("signature",signature);
          data.append("publicKey",publicKey);
          data.append("fileName","anrsh-diagnostic-no-file.txt");
          data.append("folder","/anrsh-tv");
          // Deliberately omit the file field: this probe cannot create or upload an asset.
          const probe=await fetch("https://upload.imagekit.io/api/v1/files/upload",{
            method:"POST",body:data,signal:AbortSignal.timeout(12000)
          });
          signatureProbeStatus=probe.status;
          const raw=await probe.text();
          let body={};try{body=JSON.parse(raw||"{}");}catch(_){}
          signatureProbeMessage=clean(body.message||raw,220);
          if(/invalid signature/i.test(signatureProbeMessage))signatureProbeResult="rejected";
          else if(/(file|file parameter).*(required|missing)|(required|missing).*(file|file parameter)/i.test(signatureProbeMessage))signatureProbeResult="accepted_no_file";
        }catch(e){
          signatureProbeMessage=clean(e?.message||String(e),180);
        }
        return response({
          ok:true,
          privateApi:{accepted:privateApiOk,status:privateApiStatus},
          publicKey:{present:publicKey.startsWith("public_")},
          signatureProbe:{result:signatureProbeResult,status:signatureProbeStatus,message:signatureProbeMessage}
        },200,origin);
      }

      // ANRSH TV v2: publish an already-uploaded ImageKit video without re-uploading it.
      if(url.pathname==="/api/admin/videos/register-url"&&request.method==="POST"){
        const editor=await requireEditor(request,env.DB);
        if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        await ensureVideoTable(env.DB);
        if(!isChief(editor))return response({error:"نشر الفيديوهات من صلاحية رئيس التحرير فقط."},403,origin);
        const p=await jsonBody(request);
        const raw=clean(p?.video_url,1600),title=clean(p?.title_ar,240);
        let parsed;
        try{parsed=new URL(raw);}catch(_){return response({error:"رابط الفيديو غير صالح."},400,origin);}
        const endpointRaw=String(env.IMAGEKIT_URL_ENDPOINT||"https://ik.imagekit.io/anrshmagazine2026").replace(/\/$/,"");
        let endpoint;
        try{endpoint=new URL(endpointRaw);}catch(_){return response({error:"عنوان مكتبة ImageKit غير مضبوط في الخادم."},503,origin);}
        const account=endpoint.pathname.split("/").filter(Boolean)[0]||"";
        let pathname="";
        try{pathname=decodeURIComponent(parsed.pathname);}catch(_){return response({error:"مسار ملف الفيديو غير صالح."},400,origin);}
        const extension=(pathname.split("/").pop()||"").split(".").pop().toLowerCase();
        const mimeByExtension={"mp4":"video/mp4","webm":"video/webm","mov":"video/quicktime","m4v":"video/mp4","avi":"video/x-msvideo","ogg":"video/ogg"};
        const expectedAccountPath=account?"/"+account+"/anrsh-tv/":"/anrsh-tv/";
        if(parsed.protocol!=="https:"||parsed.hostname!=="ik.imagekit.io"||parsed.username||parsed.password||parsed.port||parsed.search||parsed.hash||
          (account&&!pathname.startsWith("/"+account+"/"))||!pathname.includes("/anrsh-tv/")||!mimeByExtension[extension]||!title){
          return response({error:"أدخل رابط فيديو مباشر من مجلد anrsh-tv في مكتبة ImageKit التابعة للمجلة، مع عنوان الفيديو."},400,origin);
        }
        if(account&&pathname.split("/")[1]!==account)return response({error:"الرابط لا ينتمي إلى مكتبة ImageKit الخاصة بالمجلة."},400,origin);
        let head=null,contentType="",size=0;
        try{
          head=await fetch(parsed.toString(),{method:"HEAD",redirect:"follow",signal:AbortSignal.timeout(12000)});
          contentType=(head.headers.get("content-type")||"").split(";")[0].toLowerCase();
          size=Number(head.headers.get("content-length")||0);
        }catch(_){}
        const expectedType=mimeByExtension[extension];
        let verified=!!(head&&head.ok&&(contentType.startsWith("video/")||contentType==="application/octet-stream")&&size>0&&size<=52428800);
        if(!verified){
          // Some CDNs omit HEAD metadata. A one-byte Range probe verifies availability without downloading the video.
          try{
            const probe=await fetch(parsed.toString(),{headers:{Range:"bytes=0-0"},redirect:"follow",signal:AbortSignal.timeout(12000)});
            const probeType=(probe.headers.get("content-type")||"").split(";")[0].toLowerCase();
            const range=probe.headers.get("content-range")||"";
            const total=Number((range.match(/\/(\d+)$/)||[])[1]||probe.headers.get("content-length")||0);
            const validType=probeType.startsWith("video/")||probeType==="application/octet-stream"||(!probeType&&!!expectedType);
            verified=probe.ok&&(probe.status===206||probe.status===200)&&validType&&total>0&&total<=52428800;
            if(verified){size=total;contentType=probeType||expectedType;}
            await probe.body?.cancel();
          }catch(_){}
        }
        if(!verified)return response({error:"تعذر التحقق من الفيديو في ImageKit. تأكد أن الرابط مباشر وأن الملف متاح وحجمه لا يتجاوز 50 ميغابايت.",diagnostic:{head_status:head?.status||0,content_type:contentType||"unknown",size}},400,origin);
        if(!contentType.startsWith("video/"))contentType=expectedType;
        const canonical=parsed.toString(),key="external:"+canonical;
        const exists=await env.DB.prepare("SELECT id FROM uploaded_videos WHERE object_key=?").bind(key).first();
        if(exists)return response({ok:true,id:exists.id,status:"published",already_exists:true,video_url:canonical},200,origin);
        const ins=await env.DB.prepare("INSERT INTO uploaded_videos(object_key,file_name,content_type,file_size,title_ar,title_fr,title_en,description_ar,description_fr,description_en,status,created_by,published_at) VALUES(?,?,?,?,?,?,?,?,?,?,'published',?,?)")
          .bind(key,decodeURIComponent(pathname.split("/").pop()),contentType,size,title,clean(p?.title_fr,240)||null,clean(p?.title_en,240)||null,clean(p?.description_ar,1000)||null,clean(p?.description_fr,1000)||null,clean(p?.description_en,1000)||null,editor.id,new Date().toISOString()).run();
        return response({ok:true,id:ins.meta.last_row_id,status:"published",verification:"imagekit_cdn_range",video_url:canonical},201,origin);
      }
      if(url.pathname==="/api/admin/videos/upload-url"&&request.method==="POST"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        if(!isChief(editor))return response({error:"رفع الفيديوهات من صلاحية رئيس التحرير فقط."},403,origin);
        const imageKitPrivateKey=String(env.IMAGEKIT_PRIVATE_KEY||"").trim(),imageKitPublicKey=String(env.IMAGEKIT_PUBLIC_KEY||"").trim();
        if(!imageKitPrivateKey.startsWith("private_")||!imageKitPublicKey.startsWith("public_"))return response({error:"إعداد ImageKit غير صحيح. تحقق من إضافة المفتاح الخاص private_ والمفتاح العام public_ في أسرار ومتغيرات Cloudflare Worker."},503,origin);
        const p=await jsonBody(request),fileName=clean(p?.file_name,180),reportedType=clean(p?.content_type,100).toLowerCase(),extension=(fileName.split(".").pop()||"").toLowerCase(),mimeByExtension={"mp4":"video/mp4","webm":"video/webm","mov":"video/quicktime","m4v":"video/mp4","avi":"video/x-msvideo","ogg":"video/ogg"},type=reportedType.startsWith("video/")?reportedType:(mimeByExtension[extension]||""),size=Number(p?.file_size||0);
        const allowed=["video/mp4","video/webm","video/quicktime","video/x-msvideo","video/ogg"];
        if(!allowed.includes(type))return response({error:"صيغة الفيديو غير مدعومة. استعمل MP4 أو WebM أو MOV أو AVI أو OGG."},400,origin);
        if(!Number.isFinite(size)||size<=0||size>52428800)return response({error:"حجم الفيديو يجب ألا يتجاوز 50 ميغابايت."},400,origin);
        if(!fileName)return response({error:"اسم ملف الفيديو غير صالح."},400,origin);
        const token=crypto.randomUUID(),expire=Math.floor(Date.now()/1000)+1800;
        const signingKey=await crypto.subtle.importKey("raw",new TextEncoder().encode(imageKitPrivateKey),{name:"HMAC",hash:"SHA-1"},false,["sign"]);
        const signatureBytes=new Uint8Array(await crypto.subtle.sign("HMAC",signingKey,new TextEncoder().encode(token+expire)));
        const signature=[...signatureBytes].map(b=>b.toString(16).padStart(2,"0")).join("");
        return response({ok:true,token,expire,signature,publicKey:imageKitPublicKey,folder:"/anrsh-tv",file_name:fileName},200,origin);
      }
      if(url.pathname==="/api/admin/videos/complete"&&request.method==="POST"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        await ensureVideoTable(env.DB);
        if(!isChief(editor))return response({error:"نشر الفيديوهات من صلاحية رئيس التحرير فقط."},403,origin);
        if(!env.IMAGEKIT_PRIVATE_KEY)return response({error:"إعداد ImageKit غير مكتمل في الخادم."},503,origin);
        const p=await jsonBody(request),fileId=clean(p?.imagekit_file_id,160),filePath=clean(p?.file_path,500),fileName=clean(p?.file_name,255),reportedType=clean(p?.content_type,100).toLowerCase(),extension=(fileName.split(".").pop()||"").toLowerCase(),mimeByExtension={"mp4":"video/mp4","webm":"video/webm","mov":"video/quicktime","m4v":"video/mp4","avi":"video/x-msvideo","ogg":"video/ogg"},type=reportedType.startsWith("video/")?reportedType:(mimeByExtension[extension]||""),title=clean(p?.title_ar,240);
        const allowed=["video/mp4","video/webm","video/quicktime","video/x-msvideo","video/ogg"];
        if(!fileId||!/^\/anrsh-tv\/[A-Za-z0-9._/-]+$/.test(filePath)||filePath.includes("..")||!fileName||!title)return response({error:"بيانات الفيديو غير مكتملة أو غير صالحة."},400,origin);
        if(!allowed.includes(type))return response({error:"صيغة الفيديو غير مدعومة."},400,origin);
        const auth="Basic "+btoa(env.IMAGEKIT_PRIVATE_KEY+":");
        let verify=null,meta={};
        try{
          verify=await fetch("https://api.imagekit.io/v1/files/"+encodeURIComponent(fileId)+"/details",{headers:{Authorization:auth},signal:AbortSignal.timeout(12000)});
          meta=await verify.json().catch(()=>({}));
        }catch(_){meta={};}
        const normalizePath=value=>{try{return decodeURIComponent(String(value||"")).replace(/\/+/g,"/");}catch(_){return String(value||"").replace(/\/+/g,"/");}};
        const safePath=normalizePath(filePath);
        const metaPath=normalizePath(meta.filePath);
        const metaSize=Number(meta.size||0);
        const metadataVerified=!!(verify&&verify.ok&&meta.fileId===fileId&&metaPath===safePath&&metaSize>0&&metaSize<=52428800);
        let verifiedSize=metadataVerified?metaSize:0;
        let cdnStatus=0,cdnType="";
        if(!metadataVerified){
          let candidateUrl;
          try{candidateUrl=new URL(clean(p?.file_url,1200));}catch(_){candidateUrl=null;}
          const endpointRaw=String(env.IMAGEKIT_URL_ENDPOINT||"https://ik.imagekit.io/anrshmagazine2026").replace(/\/$/,"");
          let endpoint;
          try{endpoint=new URL(endpointRaw);}catch(_){endpoint=null;}
          const account=endpoint?endpoint.pathname.split("/").filter(Boolean)[0]:"";
          let urlPath="";
          try{urlPath=candidateUrl?decodeURIComponent(candidateUrl.pathname):"";}catch(_){urlPath="";}
          const expectedUrlPath=(account?"/"+account:"")+safePath;
          const urlMatches=!!(candidateUrl&&endpoint&&candidateUrl.protocol==="https:"&&candidateUrl.hostname===endpoint.hostname&&!candidateUrl.username&&!candidateUrl.password&&!candidateUrl.port&&urlPath===expectedUrlPath);
          if(urlMatches){
            try{
              const head=await fetch(candidateUrl.toString(),{method:"HEAD",redirect:"follow",signal:AbortSignal.timeout(12000)});
              cdnStatus=head.status;
              cdnType=(head.headers.get("content-type")||"").split(";")[0].toLowerCase();
              const headSize=Number(head.headers.get("content-length")||0);
              if(head.ok&&(cdnType.startsWith("video/")||cdnType==="application/octet-stream")&&headSize>0&&headSize<=52428800)verifiedSize=headSize;
              if(!verifiedSize){
                // CDN fallback: request only the first byte when HEAD metadata is unavailable.
                const probe=await fetch(candidateUrl.toString(),{headers:{Range:"bytes=0-0"},redirect:"follow",signal:AbortSignal.timeout(12000)});
                const probeType=(probe.headers.get("content-type")||"").split(";")[0].toLowerCase();
                const range=probe.headers.get("content-range")||"";
                const rangeSize=Number((range.match(/\/(\d+)$/)||[])[1]||probe.headers.get("content-length")||0);
                const extension=(fileName.split(".").pop()||"").toLowerCase();
                const expected=["mp4","m4v"].includes(extension)?"video/mp4":extension==="webm"?"video/webm":extension==="mov"?"video/quicktime":extension==="ogg"?"video/ogg":"";
                const validType=probeType.startsWith("video/")||probeType==="application/octet-stream"||(!probeType&&!!expected);
                if(probe.ok&&(probe.status===206||probe.status===200)&&validType&&rangeSize>0&&rangeSize<=52428800){
                  verifiedSize=rangeSize;cdnType=probeType||expected;cdnStatus=probe.status;
                }
                await probe.body?.cancel();
              }
            }catch(_){}
          }
          if(!verifiedSize){
            const reason=!verify?"details_request_failed":!verify.ok?"details_http_"+verify.status:meta.fileId!==fileId?"file_id_mismatch":metaPath!==safePath?"file_path_mismatch":!(metaSize>0)?"invalid_metadata_size":!urlMatches?"cdn_url_mismatch":cdnStatus?"cdn_http_"+cdnStatus:"cdn_head_failed";
            return response({error:"تعذر التحقق من ملف الفيديو في ImageKit. لم يتم نشره.",diagnostic:{reason,details_status:verify?verify.status:0,cdn_status:cdnStatus,cdn_content_type:cdnType}},400,origin);
          }
        }
        const key="imagekit:"+fileId+"|"+filePath;
        const exists=await env.DB.prepare("SELECT id FROM uploaded_videos WHERE object_key=?").bind(key).first();
        if(exists)return response({ok:true,id:exists.id,status:"published",already_exists:true},200,origin);
        const ins=await env.DB.prepare("INSERT INTO uploaded_videos(object_key,file_name,content_type,file_size,title_ar,title_fr,title_en,description_ar,description_fr,description_en,status,created_by,published_at) VALUES(?,?,?,?,?,?,?,?,?,?,'published',?,?)")
          .bind(key,fileName,type,verifiedSize,title,clean(p?.title_fr,240)||null,clean(p?.title_en,240)||null,clean(p?.description_ar,1000)||null,clean(p?.description_fr,1000)||null,clean(p?.description_en,1000)||null,editor.id,new Date().toISOString()).run();
        return response({ok:true,id:ins.meta.last_row_id,status:"published",verification:metadataVerified?"imagekit_api":"imagekit_cdn_head"},201,origin);
      }
      if(/^\/api\/admin\/uploaded-videos\/\d+$/.test(url.pathname)&&request.method==="DELETE"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        if(!isChief(editor))return response({error:"هذا الإجراء من صلاحية رئيس التحرير فقط."},403,origin);
        return response({ok:false,protected:true,error:"الحذف معطّل حفاظاً على أرشيف الصور والفيديوهات الأصلية. لم يتم حذف أي سجل أو ملف."},409,origin);
      }
      
      if(/^\/api\/admin\/videos\/\d+$/.test(url.pathname)&&request.method==="DELETE"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        if(!isChief(editor))return response({error:"هذا الإجراء من صلاحية رئيس التحرير فقط."},403,origin);
        return response({ok:false,protected:true,error:"الحذف معطّل حفاظاً على أرشيف الصور والفيديوهات الأصلية. لم يتم حذف أي سجل أو ملف."},409,origin);
      }
      
      if(url.pathname==="/api/admin/ads"&&request.method==="GET"){
        const editor=await requireEditor(request,env.DB);
        await ensureAdvertisementsTable(env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        if(!isChief(editor))return response({error:"إدارة الإعلانات من صلاحية رئيس التحرير فقط."},403,origin);
        const rows=await env.DB.prepare("SELECT id,title_ar,body_ar,phone,link,starts_at,ends_at,is_active,created_at FROM advertisements ORDER BY created_at DESC LIMIT 100").all();
        return response({ads:rows.results||[]},200,origin);
      }
      if(url.pathname==="/api/admin/ads"&&request.method==="POST"){
        const editor=await requireEditor(request,env.DB);
        await ensureAdvertisementsTable(env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        if(!isChief(editor))return response({error:"إضافة الإعلانات من صلاحية رئيس التحرير فقط."},403,origin);
        const p=await jsonBody(request),title=clean(p?.title_ar,240),body=clean(p?.body_ar,2000);
        const phone=null,link=clean(p?.link,1000)||null;
        let images=[];try{const raw=typeof p?.image_url==="string"?JSON.parse(p.image_url):p?.image_url;if(Array.isArray(raw))images=raw.slice(0,4);else if(typeof raw==="string")images=[raw];}catch(_){images=typeof p?.image_url==="string"?[p.image_url]:[];}
        images=images.map(x=>clean(typeof x==="string"?x:x?.url,700000)).filter(x=>/^https:\/\//i.test(x)||(/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(x)&&x.length<=700000));
        if(!title||!body||!images.length)return response({error:"العنوان والوصف وصورة واحدة على الأقل (حتى 4 صور) مطلوبة."},400,origin);
        const image=JSON.stringify(images);
        if(link&&!/^https:\/\//i.test(link))return response({error:"يجب أن يبدأ رابط الإعلان بـ HTTPS."},400,origin);
        const ins=await env.DB.prepare("INSERT INTO advertisements(title_ar,title_fr,title_en,body_ar,body_fr,body_en,image_url,phone,link,starts_at,ends_at,is_active,created_by) VALUES(?,?,?,?,?,?,?,?,?,?,?,0,?)")
          .bind(title,clean(p?.title_fr,240)||null,clean(p?.title_en,240)||null,body,clean(p?.body_fr,2000)||null,clean(p?.body_en,2000)||null,image,phone,link,clean(p?.starts_at,30)||null,clean(p?.ends_at,30)||null,editor.id).run();
        return response({ok:true,id:ins.meta.last_row_id,status:"pending"},201,origin);
      }
      if(/^\/api\/admin\/ads\/\d+\/active$/.test(url.pathname)&&request.method==="PATCH"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        if(!isChief(editor))return response({error:"اعتماد الإعلانات من صلاحية رئيس التحرير فقط."},403,origin);
        const id=Number(url.pathname.split("/")[4]),p=await jsonBody(request),active=p?.is_active?1:0;
        const result=await env.DB.prepare("UPDATE advertisements SET is_active=? WHERE id=?").bind(active,id).run();
        return response({ok:true,changes:result.meta.changes||0},200,origin);
      }
      if(/^\/api\/admin\/ads\/\d+$/.test(url.pathname)&&request.method==="DELETE"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        if(!isChief(editor))return response({error:"حذف الإعلانات من صلاحية رئيس التحرير فقط."},403,origin);
        const id=Number(url.pathname.split("/")[4]);
        await env.DB.prepare("DELETE FROM advertisements WHERE id=?").bind(id).run();
        return response({ok:true},200,origin);
      }
      if(url.pathname==="/api/admin/articles"&&request.method==="GET"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        const rows=await env.DB.prepare("SELECT id,title_ar,title_fr,title_en,category,status,created_at,published_at FROM articles ORDER BY created_at DESC LIMIT 100").all();
        const articles=(rows.results||[]).map(row=>({...row,status:row.status==="review"?"pending":row.status}));
        return response({articles},200,origin);
      }
      if(url.pathname==="/api/admin/concerns"&&request.method==="GET"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        if(!isChief(editor))return response({error:"هذه الرسائل متاحة لرئيس التحرير فقط."},403,origin);
        await env.DB.prepare("CREATE TABLE IF NOT EXISTS retiree_concerns (id INTEGER PRIMARY KEY AUTOINCREMENT,full_name TEXT NOT NULL,contact TEXT NOT NULL,subject TEXT NOT NULL,body TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'unread' CHECK(status IN ('unread','read','archived')),created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
        const rows=await env.DB.prepare("SELECT id,full_name,contact,subject,body,status,created_at FROM retiree_concerns ORDER BY created_at DESC LIMIT 100").all();
        return response({concerns:rows.results||[]},200,origin);
      }
      if(url.pathname==="/api/admin/comments"&&request.method==="GET"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        if(!isChief(editor))return response({error:"هذه القائمة متاحة لرئيس التحرير فقط."},403,origin);
        const rows=await env.DB.prepare("SELECT id,full_name,email,body,status,created_at FROM comments ORDER BY created_at DESC LIMIT 100").all();
        return response({comments:rows.results||[]},200,origin);
      }
      if(url.pathname==="/api/admin/breaking-news"&&request.method==="GET"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        if(!isChief(editor))return response({error:"هذه القائمة متاحة لرئيس التحرير فقط."},403,origin);
        const rows=await env.DB.prepare("SELECT id,text_ar,text_fr,text_en,is_active,created_at FROM breaking_news ORDER BY created_at DESC LIMIT 50").all();
        return response({breaking_news:rows.results||[]},200,origin);
      }
      if(url.pathname==="/api/admin/articles"&&request.method==="POST"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        await ensureArticleImagesTable(env.DB);
        const p=await jsonBody(request),title=clean(p?.title_ar,240),body=clean(p?.body_ar,20000);
        if(!title||!body)return response({error:"العنوان والنص العربي مطلوبان."},400,origin);
        const status=isChief(editor)&&p?.status==="published"?"published":"review";
        const titleFr=clean(p?.title_fr,240)||null,titleEn=clean(p?.title_en,240)||null;
        const bodyFr=clean(p?.body_fr,20000)||null,bodyEn=clean(p?.body_en,20000)||null,category=clean(p?.category,80)||"news";
        const ins=await insertAvailable(env.DB,"articles",{
          title,content:body,category,title_ar:title,title_fr:titleFr,title_en:titleEn,
          body_ar:body,body_fr:bodyFr,body_en:bodyEn,status,
          published_at:status==="published"?new Date().toISOString():null
        });
        const id=ins.meta.last_row_id,images=Array.isArray(p?.images)?p.images.slice(0,8):[];
        for(let i=0;i<images.length;i++){const u=clean(images[i]?.url,650000);const remote=/^https:\/\//i.test(u);const inline=/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(u)&&u.length<=650000;if(remote||inline)await env.DB.prepare("INSERT INTO article_images(article_id,image_url,alt_text,sort_order) VALUES(?,?,?,?)").bind(id,u,clean(images[i]?.alt,240),i).run();}
        return response({ok:true,id,status},201,origin);
      }
      if(/^\/api\/admin\/articles\/\d+\/status$/.test(url.pathname)&&request.method==="PATCH"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);if(!isChief(editor))return response({error:"اعتماد النشر من صلاحية رئيس التحرير فقط."},403,origin);
        const id=Number(url.pathname.split("/")[4]),p=await jsonBody(request),requestedStatus=["draft","review","pending","published","rejected"].includes(p?.status)?p.status:null;
        if(!requestedStatus)return response({error:"حالة المقال غير صالحة."},400,origin);
        const status=(requestedStatus==="pending"||requestedStatus==="review")?"review":requestedStatus;
        const result=await env.DB.prepare("UPDATE articles SET status=?,published_at=? WHERE id=?").bind(status,status==="published"?new Date().toISOString():null,id).run();
        return response({ok:true,changes:result.meta.changes||0},200,origin);
      }
      if(url.pathname==="/api/admin/breaking-news"&&request.method==="POST"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);if(!isChief(editor))return response({error:"هذه العملية من صلاحية رئيس التحرير فقط."},403,origin);
        const p=await jsonBody(request),ar=clean(p?.text_ar,500);if(!ar)return response({error:"النص العربي مطلوب."},400,origin);
        const fr=clean(p?.text_fr,500)||null,en=clean(p?.text_en,500)||null,active=p?.is_active===false?0:1;
        const ins=await insertAvailable(env.DB,"breaking_news",{
          title:ar,message:ar,text_ar:ar,text_fr:fr,text_en:en,is_active:active,
          approved_by:active?editor.email:null,status:active?"approved":"draft",
          approved_at:active?new Date().toISOString():null
        });
        return response({ok:true,id:ins.meta.last_row_id},201,origin);
      }
      if(/^\/api\/admin\/breaking-news\/\d+\/active$/.test(url.pathname)&&request.method==="PATCH"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);if(!isChief(editor))return response({error:"هذه العملية من صلاحية رئيس التحرير فقط."},403,origin);
        const id=Number(url.pathname.split("/")[4]),p=await jsonBody(request);
        await env.DB.prepare("UPDATE breaking_news SET is_active=? WHERE id=?").bind(p?.is_active?1:0,id).run();return response({ok:true},200,origin);
      }
      if(/^\/api\/admin\/comments\/\d+\/status$/.test(url.pathname)&&request.method==="PATCH"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);if(!isChief(editor))return response({error:"مراجعة التعليقات من صلاحية رئيس التحرير فقط."},403,origin);
        const id=Number(url.pathname.split("/")[4]),p=await jsonBody(request),status=["approved","rejected"].includes(p?.status)?p.status:null;
        if(!status)return response({error:"حالة التعليق غير صالحة."},400,origin);
        await env.DB.prepare("UPDATE comments SET status=?,reviewed_at=datetime('now') WHERE id=?").bind(status,id).run();return response({ok:true},200,origin);
      }

      if (url.pathname === "/api/videos" && request.method === "GET") {
        await ensureVideoTable(env.DB);
        const requested=(url.searchParams.get("lang")||"ar").toLowerCase(),language=["ar","fr","en"].includes(requested)?requested:"ar";
        // Keep the original archive records intact. A previous soft-removal marker
        // must not hide a file that still exists in its configured storage provider.
        const rows=await env.DB.prepare("SELECT id,object_key,content_type,title_ar,title_fr,title_en,description_ar,description_fr,description_en,created_at,removed_at FROM uploaded_videos WHERE status='published' ORDER BY created_at DESC LIMIT 100").all();
        const supabaseBase=(env.SUPABASE_URL||"").replace(/\/$/,"");
        const imagekitBase=(env.IMAGEKIT_URL_ENDPOINT||"https://ik.imagekit.io/anrshmagazine2026").replace(/\/$/,"");
        const candidates=(rows.results||[]).map(v=>{
          let video_url="";
          const key=String(v.object_key||"").trim();
          if(key.startsWith("imagekit:")){
            const stored=key.slice(9),separator=stored.indexOf("|");
            const filePath=separator>=0?stored.slice(separator+1):stored;
            if(/^https?:\/\//i.test(filePath)) video_url=filePath;
            else if(filePath) video_url=imagekitBase+encodeURI(filePath.startsWith("/")?filePath:"/"+filePath);
          }else if(key.startsWith("external:")){
            video_url=key.slice(9);
          }else if(/^https?:\/\//i.test(key)){
            video_url=key;
          }else if(supabaseBase){
            video_url=supabaseBase+"/storage/v1/object/public/anrsh-presse-videos/"+key.split("/").map(encodeURIComponent).join("/");
          }
          // Preserve the exact original ImageKit URL. Do not add transformation
          // directives to video paths; the original asset must be delivered directly.
          return {...v,video_url,title:v["title_"+language]||v.title_ar,description:v["description_"+language]||v.description_ar||""};
        }).filter(v=>!!String(v.video_url||""));
        // Verify each original object with a one-byte request. This restores only
        // files that are actually reachable; no D1 row, status, or storage object is changed.
        const checked=await Promise.all(candidates.map(async v=>{
          if(!v.removed_at)return v;
          try{
            const probe=await fetch(v.video_url,{headers:{Range:"bytes=0-0"},redirect:"follow",signal:AbortSignal.timeout(9000)});
            const type=(probe.headers.get("content-type")||"").split(";")[0].toLowerCase();
            const valid=(probe.status===206||probe.status===200)&&(type.startsWith("video/")||type==="application/octet-stream");
            await probe.body?.cancel();
            return valid?{...v,archive_recovered:true}:null;
          }catch(_){return null;}
        }));
        const videos=checked.filter(Boolean);
        const removedCandidates=candidates.filter(v=>!!v.removed_at).length;
        return response({videos,language,archive_recovery:{
          records_checked:removedCandidates,
          playable_records:videos.length,
          recovered_from_archive:videos.filter(v=>v.archive_recovered).length,
          unavailable_records:removedCandidates-videos.filter(v=>v.archive_recovered).length,
          database_unchanged:true
        }},200,origin);
      }

      if(url.pathname==="/api/ads"&&request.method==="GET"){
        const requested=(url.searchParams.get("lang")||"ar").toLowerCase(),language=["ar","fr","en"].includes(requested)?requested:"ar";
        const rows=await env.DB.prepare("SELECT id,title_ar,title_fr,title_en,body_ar,body_fr,body_en,image_url,phone,link,starts_at,ends_at,created_at FROM advertisements WHERE is_active=1 AND (starts_at IS NULL OR starts_at='' OR date(starts_at)<=date('now')) AND (ends_at IS NULL OR ends_at='' OR date(ends_at)>=date('now')) ORDER BY created_at DESC LIMIT 30").all();
        const ads=(rows.results||[]).map(a=>{let images=[];try{const parsed=JSON.parse(a.image_url||"");images=Array.isArray(parsed)?parsed:[];}catch(_){}if(!images.length&&a.image_url)images=[a.image_url];return {...a,images,image_url:images[0]||"",title:a["title_"+language]||a.title_ar,body:a["body_"+language]||a.body_ar};});
        return response({ads,language},200,origin);
      }

      if(url.pathname==="/api/article-view"&&request.method==="POST"){
        const payload=await jsonBody(request),articleId=Number(payload?.articleId);
        if(!Number.isSafeInteger(articleId)||articleId<1)return response({error:"معرّف المقال غير صالح."},400,origin);
        const article=await env.DB.prepare("SELECT id FROM articles WHERE id=? AND status='published'").bind(articleId).first();
        if(!article)return response({error:"المقال غير متاح."},404,origin);
        await ensureArticleViewsTable(env.DB);
        await env.DB.prepare("INSERT INTO article_views(article_id) VALUES(?)").bind(articleId).run();
        return response({ok:true},201,origin);
      }

      if (url.pathname === "/api/articles" && request.method === "GET") {
        const requested = (url.searchParams.get("lang") || "ar").toLowerCase();
        const language = ["ar", "fr", "en"].includes(requested) ? requested : "ar";
        const includeAllImages = url.searchParams.get("gallery") === "1";
        const articles = await publicArticles(env.DB, language, includeAllImages);
        return response({ articles, language, gallery: includeAllImages }, 200, origin);
      }

      if (url.pathname === "/api/breaking-news" && request.method === "GET") {
        const requested = (url.searchParams.get("lang") || "ar").toLowerCase();
        const language = ["ar", "fr", "en"].includes(requested) ? requested : "ar";
        const breaking_news = await publicBreakingNews(env.DB, language);
        return response({ breaking_news, language }, 200, origin);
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

      if (url.pathname === "/api/install" && request.method === "POST") {
        const payload = await jsonBody(request);
        const visitorId = clean(payload?.visitorId, 100);
        if (!/^[a-zA-Z0-9_-]{16,100}$/.test(visitorId)) {
          return response({ error: "Invalid visitor identifier" }, 400, origin);
        }
        await env.DB.prepare(`CREATE TABLE IF NOT EXISTS app_installs (
          install_hash TEXT PRIMARY KEY,
          installed_at TEXT NOT NULL DEFAULT (datetime('now'))
        )`).run();
        const installHash = await sha256(visitorId + (env.INSTALL_PEPPER || env.VISITOR_PEPPER || ""));
        await env.DB.prepare("INSERT OR IGNORE INTO app_installs (install_hash) VALUES (?)").bind(installHash).run();
        return response({ ok: true }, 200, origin);
      }

      if (url.pathname === "/api/stats" && request.method === "GET") {
        const day = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Africa/Algiers", year: "numeric", month: "2-digit", day: "2-digit"
        }).format(new Date());
        await env.DB.prepare(`CREATE TABLE IF NOT EXISTS app_installs (
          install_hash TEXT PRIMARY KEY,
          installed_at TEXT NOT NULL DEFAULT (datetime('now'))
        )`).run();
        const visitColumns = await tableColumns(env.DB, "visits");
        let total = 0, today = 0;
        if (visitColumns.has("visitor_hash") && visitColumns.has("visit_date")) {
          const counts = await Promise.all([
            env.DB.prepare("SELECT COUNT(DISTINCT visitor_hash) AS n FROM visits").first(),
            env.DB.prepare("SELECT COUNT(*) AS n FROM visits WHERE visit_date = ?").bind(day).first()
          ]);
          total = counts[0]?.n || 0;
          today = counts[1]?.n || 0;
        } else if (visitColumns.has("visitor_id") && visitColumns.has("visit_date")) {
          const counts = await Promise.all([
            env.DB.prepare("SELECT COUNT(DISTINCT visitor_id) AS n FROM visits").first(),
            env.DB.prepare("SELECT COUNT(*) AS n FROM visits WHERE visit_date = ?").bind(day).first()
          ]);
          total = counts[0]?.n || 0;
          today = counts[1]?.n || 0;
        }
        const installs = await env.DB.prepare("SELECT COUNT(*) AS n FROM app_installs").first();
        return response({ total, today, installs: installs?.n || 0 }, 200, origin);
      }

      if(url.pathname==="/api/concerns"&&request.method==="POST"){
        const length=Number(request.headers.get("Content-Length")||0);if(length>9000)return response({error:"حجم الرسالة أكبر من المسموح."},413,origin);
        const payload=await jsonBody(request);if(!payload)return response({error:"صيغة الرسالة غير صحيحة."},400,origin);
        if(clean(payload.website,200))return response({ok:true,message:"تم استلام رسالتك."},201,origin);
        const fullName=clean(payload.fullName,100),contact=clean(payload.contact,254).toLowerCase(),subject=clean(payload.subject,40),body=clean(payload.body,3000);
        const subjects=["concern","suggestion","social","health","retirement","other"];
        if(fullName.length<3||!validEmail(contact)||!subjects.includes(subject)||body.length<10)return response({error:"يرجى إدخال الاسم والبريد الإلكتروني ونوع الرسالة ونص واضح (10 أحرف على الأقل)."},400,origin);
        if(payload.consent!==true)return response({error:"يرجى الموافقة على استخدام بيانات التواصل للرد على رسالتك."},400,origin);
        await env.DB.prepare("CREATE TABLE IF NOT EXISTS retiree_concerns (id INTEGER PRIMARY KEY AUTOINCREMENT,full_name TEXT NOT NULL,contact TEXT NOT NULL,subject TEXT NOT NULL,body TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'unread' CHECK(status IN ('unread','read','archived')),created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
        await env.DB.prepare("CREATE TABLE IF NOT EXISTS concern_rate_limits (rate_key TEXT PRIMARY KEY,day TEXT NOT NULL,count INTEGER NOT NULL DEFAULT 0)").run();
        const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Algiers",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
        const ip=request.headers.get("CF-Connecting-IP")||"unknown";const rateKey=await sha256(ip+"|"+day+"|"+(env.CONCERN_RATE_PEPPER||env.VISITOR_PEPPER||"anrsh-presse"));
        await env.DB.prepare("INSERT INTO concern_rate_limits(rate_key,day,count) VALUES(?,?,1) ON CONFLICT(rate_key) DO UPDATE SET count=count+1").bind(rateKey,day).run();
        const rate=await env.DB.prepare("SELECT count FROM concern_rate_limits WHERE rate_key=?").bind(rateKey).first();
        if((rate?.count||0)>5)return response({error:"تم بلوغ الحد اليومي لإرسال الرسائل. يرجى المحاولة غداً."},429,origin);
        await env.DB.prepare("DELETE FROM concern_rate_limits WHERE day<>?").bind(day).run();
        await env.DB.prepare("INSERT INTO retiree_concerns(full_name,contact,subject,body,status) VALUES(?,?,?,?,'unread')").bind(fullName,contact,subject,body).run();
        return response({ok:true,message:"تم استلام رسالتك بسرية. ستراجعها هيئة التحرير للتواصل معك عند الحاجة."},201,origin);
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
      console.error("ANRSH_PRESSE_API_ERROR", error?.stack || error?.message || String(error));
      return response({ error: "حدث خطأ داخلي في الخدمة" }, 500, origin);
    }
  }
};
