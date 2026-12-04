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
  const allowed = [...new Set(["https://anrsh-presse.pages.dev", "https://irched66.github.io", ...(env.ALLOWED_ORIGIN || "").split(",").map(x => x.trim()).filter(Boolean)])];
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



function constantTimeEqual(a,b){if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
function toBase64Url(bytes){let s="";for(const b of bytes)s+=String.fromCharCode(b);return btoa(s).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");}
function fromBase64Url(s){const b=s.replace(/-/g,"+").replace(/_/g,"/");return Uint8Array.from(atob(b+"=".repeat((4-b.length%4)%4)),c=>c.charCodeAt(0));}
async function hashPassword(password,saltText){const salt=saltText||toBase64Url(crypto.getRandomValues(new Uint8Array(16)));const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:fromBase64Url(salt),iterations:100000,hash:"SHA-256"},key,256);return "pbkdf2$100000$"+salt+"$"+toBase64Url(new Uint8Array(bits));}
async function verifyPassword(password,stored){const p=String(stored||"").split("$");if(p.length!==4||p[0]!=="pbkdf2"||p[1]!=="100000")return false;return constantTimeEqual(await hashPassword(password,p[2]),stored);}
async function createSession(db,editorId){const token=toBase64Url(crypto.getRandomValues(new Uint8Array(32)));const expires=new Date(Date.now()+8*60*60*1000).toISOString();await db.prepare("INSERT INTO editor_sessions (editor_id,token_hash,expires_at) VALUES (?,?,?)").bind(editorId,await sha256(token),expires).run();return {token,expiresAt:expires};}
async function requireEditor(request,db){const m=(request.headers.get("Authorization")||"").match(/^Bearer ([A-Za-z0-9_-]{40,})$/);if(!m)return null;return await db.prepare("SELECT e.id,e.email,e.role,e.must_change_password FROM editor_sessions s JOIN editors e ON e.id=s.editor_id WHERE s.token_hash=? AND datetime(s.expires_at)>datetime('now') AND e.is_active=1").bind(await sha256(m[1])).first();}
function isChief(editor){return !!editor&&editor.role==="editor_in_chief";}
async function jsonBody(request){try{return await request.json();}catch(_){return null;}}

async function tableColumns(db, table) {
  const rows = await db.prepare(`PRAGMA table_info("${table}")`).all();
  return new Set((rows.results || []).map(row => row.name));
}

function chooseColumn(columns, candidates) {
  return candidates.find(name => columns.has(name)) || null;
}

async function publicArticles(db, language) {
  const columns = await tableColumns(db, "articles");
  const statusCol = chooseColumn(columns, ["status", "publication_status"]);
  const orderCol = chooseColumn(columns, ["published_at", "published_on", "created_at", "id"]);
  if (!columns.size || !statusCol) return [];
  const order = orderCol ? ` ORDER BY "${orderCol}" DESC` : "";
  const rows = await db.prepare(
    `SELECT * FROM articles WHERE "${statusCol}" = 'published'${order} LIMIT 100`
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
        const imageRows = await db.prepare(
          `SELECT article_id, image_url, alt_text FROM article_images WHERE article_id IN (${placeholders})${orderImages}`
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
  return articles.map(row => {
    const images = imagesByArticle[row.id] || [];
    return {
      ...row,
      title: row["title_" + language] || row.title || row.title_ar || row.headline || "",
      content: row["body_" + language] || row["content_" + language] ||
        row.content || row.body || row["body_ar"] || row.excerpt || row.summary || "",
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
          time: new Date().toISOString()
        }, 200, origin);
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

      if(url.pathname==="/api/admin/videos"&&request.method==="GET"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        if(!isChief(editor))return response({error:"إدارة الفيديوهات من صلاحية رئيس التحرير فقط."},403,origin);
        const rows=await env.DB.prepare("SELECT id,youtube_id,title_ar,title_fr,title_en,status,created_at FROM videos ORDER BY created_at DESC LIMIT 100").all();
        return response({videos:rows.results||[]},200,origin);
      }
      if(url.pathname==="/api/admin/videos"&&request.method==="POST"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        if(!isChief(editor))return response({error:"إضافة الفيديوهات من صلاحية رئيس التحرير فقط."},403,origin);
        const p=await jsonBody(request),raw=clean(p?.youtube_url,500),title=clean(p?.title_ar,240);
        let videoId="";
        try{
          const u=new URL(raw);
          if(u.protocol!=="https:"&&u.protocol!=="http:")throw new Error("bad");
          if(u.hostname==="youtu.be")videoId=u.pathname.split("/").filter(Boolean)[0]||"";
          else if(["youtube.com","www.youtube.com","m.youtube.com","youtube-nocookie.com","www.youtube-nocookie.com"].includes(u.hostname)){
            if(u.pathname==="/watch")videoId=u.searchParams.get("v")||"";
            else if(/^\/(embed|shorts)\//.test(u.pathname))videoId=u.pathname.split("/")[2]||"";
          }
        }catch(_){}
        if(!/^[A-Za-z0-9_-]{11}$/.test(videoId))return response({error:"رابط YouTube غير صالح. أدخل رابط فيديو عادي أو Shorts."},400,origin);
        if(!title)return response({error:"عنوان الفيديو بالعربية مطلوب."},400,origin);
        const ins=await env.DB.prepare("INSERT INTO videos(youtube_id,title_ar,title_fr,title_en,description_ar,description_fr,description_en,status,published_at) VALUES(?,?,?,?,?,?,?,'published',?)")
          .bind(videoId,title,clean(p?.title_fr,240)||null,clean(p?.title_en,240)||null,clean(p?.description_ar,1000)||null,clean(p?.description_fr,1000)||null,clean(p?.description_en,1000)||null,new Date().toISOString()).run();
        return response({ok:true,id:ins.meta.last_row_id,status:"published"},201,origin);
      }
      if(/^\/api\/admin\/videos\/\d+$/.test(url.pathname)&&request.method==="DELETE"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        if(!isChief(editor))return response({error:"حذف الفيديوهات من صلاحية رئيس التحرير فقط."},403,origin);
        const id=Number(url.pathname.split("/")[4]);
        await env.DB.prepare("DELETE FROM videos WHERE id=?").bind(id).run();
        return response({ok:true},200,origin);
      }
      if(url.pathname==="/api/admin/articles"&&request.method==="GET"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);
        const rows=await env.DB.prepare("SELECT id,title_ar,title_fr,title_en,category,status,created_at,published_at FROM articles ORDER BY created_at DESC LIMIT 100").all();
        const articles=(rows.results||[]).map(row=>({...row,status:row.status==="review"?"pending":row.status}));
        return response({articles},200,origin);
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
        const p=await jsonBody(request),title=clean(p?.title_ar,240),body=clean(p?.body_ar,20000);
        if(!title||!body)return response({error:"العنوان والنص العربي مطلوبان."},400,origin);
        const status=isChief(editor)&&p?.status==="published"?"published":"pending";
        const titleFr=clean(p?.title_fr,240)||null,titleEn=clean(p?.title_en,240)||null;
        const bodyFr=clean(p?.body_fr,20000)||null,bodyEn=clean(p?.body_en,20000)||null,category=clean(p?.category,80)||"news";
        const ins=await env.DB.prepare("INSERT INTO articles(title,content,category,title_ar,title_fr,title_en,body_ar,body_fr,body_en,status,published_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)")
          .bind(title,body,category,title,titleFr,titleEn,body,bodyFr,bodyEn,status==="pending"?"review":status,status==="published"?new Date().toISOString():null).run();
        const id=ins.meta.last_row_id,images=Array.isArray(p?.images)?p.images.slice(0,8):[];
        for(let i=0;i<images.length;i++){const u=clean(images[i]?.url,650000);const remote=/^https:\/\//i.test(u);const inline=/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(u)&&u.length<=650000;if(remote||inline)await env.DB.prepare("INSERT INTO article_images(article_id,image_url,alt_text,sort_order) VALUES(?,?,?,?)").bind(id,u,clean(images[i]?.alt,240),i).run();}
        return response({ok:true,id,status},201,origin);
      }
      if(/^\/api\/admin\/articles\/\d+\/status$/.test(url.pathname)&&request.method==="PATCH"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);if(!isChief(editor))return response({error:"اعتماد النشر من صلاحية رئيس التحرير فقط."},403,origin);
        const id=Number(url.pathname.split("/")[4]),p=await jsonBody(request),requestedStatus=["draft","pending","published","rejected"].includes(p?.status)?p.status:null;
        if(!requestedStatus)return response({error:"حالة المقال غير صالحة."},400,origin);
        const status=requestedStatus==="pending"?"review":requestedStatus;
        const result=await env.DB.prepare("UPDATE articles SET status=?,published_at=? WHERE id=?").bind(status,status==="published"?new Date().toISOString():null,id).run();
        return response({ok:true,changes:result.meta.changes||0},200,origin);
      }
      if(url.pathname==="/api/admin/breaking-news"&&request.method==="POST"){
        const editor=await requireEditor(request,env.DB);if(!editor)return response({error:"يلزم تسجيل الدخول."},401,origin);if(!isChief(editor))return response({error:"هذه العملية من صلاحية رئيس التحرير فقط."},403,origin);
        const p=await jsonBody(request),ar=clean(p?.text_ar,500);if(!ar)return response({error:"النص العربي مطلوب."},400,origin);
        const fr=clean(p?.text_fr,500)||null,en=clean(p?.text_en,500)||null,active=p?.is_active===false?0:1;
        const ins=await env.DB.prepare("INSERT INTO breaking_news(title,message,text_ar,text_fr,text_en,is_active,approved_by,status,approved_at) VALUES(?,?,?,?,?,?,?,?,?)")
          .bind(ar,ar,ar,fr,en,active,active?editor.email:null,active?"approved":"draft",active?new Date().toISOString():null).run();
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
        const requested=(url.searchParams.get("lang")||"ar").toLowerCase();
        const language=["ar","fr","en"].includes(requested)?requested:"ar";
        const rows=await env.DB.prepare("SELECT id,youtube_id,title_ar,title_fr,title_en,description_ar,description_fr,description_en,created_at FROM videos WHERE status='published' ORDER BY created_at DESC LIMIT 100").all();
        return response({videos:(rows.results||[]).map(v=>({...v,title:v["title_"+language]||v.title_ar,description:v["description_"+language]||v.description_ar||""})),language},200,origin);
      }

      if (url.pathname === "/api/articles" && request.method === "GET") {
        const requested = (url.searchParams.get("lang") || "ar").toLowerCase();
        const language = ["ar", "fr", "en"].includes(requested) ? requested : "ar";
        const articles = await publicArticles(env.DB, language);
        return response({ articles, language }, 200, origin);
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
      console.error("ANRSH_PRESSE_API_ERROR", error?.stack || error?.message || String(error));
      return response({ error: "حدث خطأ داخلي في الخدمة" }, 500, origin);
    }
  }
};
