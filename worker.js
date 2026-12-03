const H={"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"};
const EMAIL="anrsh1994@gmail.com",TTL=28800,MAX=12*1024*1024,MAXIMG=850*1024;
const clean=(v,n)=>typeof v==="string"?v.trim().slice(0,n):"";
const json=(d,s=200,o="")=>new Response(JSON.stringify(d),{status:s,headers:{...H,"access-control-allow-origin":o,"access-control-allow-credentials":"true","vary":"Origin"}});
const validEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
async function digest(v){return [...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v)))].map(x=>x.toString(16).padStart(2,"0")).join("");}
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
async function pwHash(p,s){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(p),"PBKDF2",false,["deriveBits"]);return b64(await crypto.subtle.deriveBits({name:"PBKDF2",salt:new TextEncoder().encode(s),iterations:180000,hash:"SHA-256"},k,256));}
function origin(req,env){const o=req.headers.get("Origin");if(!o)return "";return (env.ALLOWED_ORIGIN||"").split(",").map(x=>x.trim()).includes(o)?o:null;}
function token(req){return (req.headers.get("Cookie")||"").match(/(?:^|; )ANRSH_PRESSE_SESSION=([^;]+)/)?.[1]||"";}
async function read(req){const n=Number(req.headers.get("content-length")||0);if(n>MAX)throw Error("حجم الطلب كبير");return req.json();}
async function session(req,env){const t=token(req);if(!t)return null;return await env.DB.prepare("SELECT s.csrf_token,e.id,e.email,e.role FROM editor_sessions s JOIN editors e ON e.id=s.editor_id WHERE s.token_hash=? AND s.expires_at>datetime('now') AND e.is_active=1").bind(await digest(t)).first();}
function csrf(req,s){return !!s&&req.headers.get("x-csrf-token")===s.csrf_token;}
async function admin(req,env){const s=await session(req,env);return s?.role==="editor_in_chief"&&csrf(req,s)?s:null;}
function decodeImage(x,maxBytes=MAXIMG){
 const type=clean(x?.type,40);
 if(!["image/jpeg","image/png","image/webp"].includes(type))throw Error("الصيغ المدعومة JPG وPNG وWebP فقط");
 const m=clean(x?.data,Math.ceil(maxBytes*1.4)+100).match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
 if(!m)throw Error("ملف صورة غير صالح");
 const raw=atob(m[2]);
 if(raw.length>maxBytes)throw Error("حجم الصورة يتجاوز الحد المسموح");
 return {type,raw,alt:clean(x.alt,160)};
}
async function storeImages(images,env,id){
 if(!Array.isArray(images)||images.length>4)throw Error("الحد الأقصى أربع صور للمقال");
 const prepared=images.map(x=>decodeImage(x)),saved=[];
 try{
  for(const x of prepared){
   const key="articles/"+id+"/"+crypto.randomUUID();
   const bytes=Uint8Array.from(x.raw,z=>z.charCodeAt(0));
   await env.DB.prepare("INSERT INTO media_files(media_key,content_type,data,owner_type,owner_id,alt_text) VALUES(?,?,?,'article',?,?)").bind(key,x.type,bytes,id,x.alt).run();
   saved.push({key,alt:x.alt});
  }
  return saved;
 }catch(err){
  await Promise.all(saved.map(x=>env.DB.prepare("DELETE FROM media_files WHERE media_key=?").bind(x.key).run().catch(()=>{})));
  throw err;
 }
}
export default {async fetch(req,env){
 const o=origin(req,env);if(o===null)return json({error:"Origin not allowed"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"access-control-allow-origin":o,"access-control-allow-methods":"GET,POST,PATCH,OPTIONS","access-control-allow-headers":"Content-Type,X-CSRF-Token","access-control-allow-credentials":"true","access-control-max-age":"86400","vary":"Origin"}});
 if(!env.DB)return json({error:"D1 binding DB is missing"},503,o);
 const u=new URL(req.url),p=u.pathname;
 try{
 if(p==="/api/health"&&req.method==="GET"){const dbCheck=await env.DB.prepare("SELECT 1 AS ok").first();if(!dbCheck?.ok)return json({ok:false,service:"ANRSH PRESSE",database:"unavailable",media:false},503,o);await env.DB.prepare("SELECT 1 FROM media_files LIMIT 1").first();return json({ok:true,service:"ANRSH PRESSE",database:"connected",media:true,media_storage:"D1"},200,o);}
 if(p==="/api/visit"&&req.method==="POST"){const x=await read(req),v=clean(x.visitorId,100);if(!/^[A-Za-z0-9_-]{16,100}$/.test(v))return json({error:"معرف زائر غير صالح"},400,o);const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Algiers",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());await env.DB.prepare("INSERT OR IGNORE INTO visits(visit_date,visitor_hash) VALUES(?,?)").bind(day,await digest(v+(env.VISITOR_PEPPER||""))).run();return json({ok:true},200,o);}
 if(p==="/api/stats"&&req.method==="GET"){const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Algiers",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());const [a,b]=await Promise.all([env.DB.prepare("SELECT COUNT(*) n FROM visits").first(),env.DB.prepare("SELECT COUNT(*) n FROM visits WHERE visit_date=?").bind(day).first()]);return json({total:a?.n||0,today:b?.n||0},200,o);}
 if(p==="/api/admin/status"&&req.method==="GET"){const count=await env.DB.prepare("SELECT COUNT(*) n FROM editors").first();return json({configured:(count?.n||0)>0},200,o);}
 if(p==="/api/admin/setup"&&req.method==="POST"){const x=await read(req);if(!env.EDITOR_BOOTSTRAP_TOKEN||x.bootstrapToken!==env.EDITOR_BOOTSTRAP_TOKEN)return json({error:"رمز التهيئة غير صحيح"},403,o);const count=await env.DB.prepare("SELECT COUNT(*) n FROM editors").first();if(count?.n)return json({error:"الحساب مهيأ مسبقاً"},409,o);const email=clean(x.email,254).toLowerCase(),pass=typeof x.password==="string"?x.password:"";if(!validEmail(email)||pass.length<14||pass.length>128)return json({error:"أدخل بريداً إلكترونياً صحيحاً وكلمة مرور من 14 إلى 128 محرفاً"},400,o);const salt=b64(crypto.getRandomValues(new Uint8Array(16)));await env.DB.prepare("INSERT INTO editors(email,password_hash,role,must_change_password,is_active) VALUES(?,?,'editor_in_chief',0,1)").bind(email,"pbkdf2$"+salt+"$"+await pwHash(pass,salt)).run();return json({ok:true,message:"تم إنشاء حساب رئيس التحرير. احذف EDITOR_BOOTSTRAP_TOKEN بعد التهيئة."},201,o);}
 if(p==="/api/admin/login"&&req.method==="POST"){const ip=await digest(req.headers.get("CF-Connecting-IP")||"unknown"),limit=await env.DB.prepare("SELECT attempts,window_started_at,locked_until FROM editor_login_attempts WHERE ip_hash=?").bind(ip).first();if(limit?.locked_until&&new Date(limit.locked_until+"Z").getTime()>Date.now())return json({error:"محاولات دخول كثيرة؛ أعد المحاولة بعد 15 دقيقة."},429,o);const x=await read(req),e=await env.DB.prepare("SELECT * FROM editors WHERE email=? AND is_active=1").bind(clean(x.email,254).toLowerCase()).first();if(!e||!e.password_hash.startsWith("pbkdf2$")){await env.DB.prepare("INSERT INTO editor_login_attempts(ip_hash,attempts,window_started_at,locked_until) VALUES(?,1,datetime('now'),NULL) ON CONFLICT(ip_hash) DO UPDATE SET attempts=CASE WHEN window_started_at<datetime('now','-15 minutes') THEN 1 ELSE attempts+1 END,window_started_at=CASE WHEN window_started_at<datetime('now','-15 minutes') THEN datetime('now') ELSE window_started_at END,locked_until=CASE WHEN attempts>=4 AND window_started_at>=datetime('now','-15 minutes') THEN datetime('now','+15 minutes') ELSE locked_until END").bind(ip).run();return json({error:"بيانات الدخول غير صحيحة"},401,o);}const [,salt,stored]=e.password_hash.split("$");if(await pwHash(typeof x.password==="string"?x.password:"",salt)!==stored){await env.DB.prepare("INSERT INTO editor_login_attempts(ip_hash,attempts,window_started_at,locked_until) VALUES(?,1,datetime('now'),NULL) ON CONFLICT(ip_hash) DO UPDATE SET attempts=CASE WHEN window_started_at<datetime('now','-15 minutes') THEN 1 ELSE attempts+1 END,window_started_at=CASE WHEN window_started_at<datetime('now','-15 minutes') THEN datetime('now') ELSE window_started_at END,locked_until=CASE WHEN attempts>=4 AND window_started_at>=datetime('now','-15 minutes') THEN datetime('now','+15 minutes') ELSE locked_until END").bind(ip).run();return json({error:"بيانات الدخول غير صحيحة"},401,o);}await env.DB.prepare("DELETE FROM editor_login_attempts WHERE ip_hash=?").bind(ip).run();const t=b64(crypto.getRandomValues(new Uint8Array(32))),c=b64(crypto.getRandomValues(new Uint8Array(24))),exp=new Date(Date.now()+TTL*1000).toISOString().replace("T"," ").slice(0,19);await env.DB.prepare("INSERT INTO editor_sessions(editor_id,token_hash,csrf_token,expires_at) VALUES(?,?,?,?)").bind(e.id,await digest(t),c,exp).run();const r=json({ok:true,email:e.email,role:e.role,csrfToken:c},200,o);r.headers.append("set-cookie","ANRSH_PRESSE_SESSION="+t+"; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age="+TTL);return r;}
 if(p==="/api/admin/me"&&req.method==="GET"){const s=await session(req,env);return s?json({ok:true,email:s.email,role:s.role,csrfToken:s.csrf_token},200,o):json({error:"غير مسجل"},401,o);}
 if(p==="/api/admin/logout"&&req.method==="POST"){const s=await session(req,env);if(s&&csrf(req,s))await env.DB.prepare("DELETE FROM editor_sessions WHERE token_hash=?").bind(await digest(token(req))).run();const r=json({ok:true},200,o);r.headers.append("set-cookie","ANRSH_PRESSE_SESSION=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0");return r;}
 if(p==="/api/submissions"&&req.method==="POST"){
  const x=await read(req),name=clean(x.authorName,120),email=clean(x.email,254).toLowerCase(),title=clean(x.title,220),body=clean(x.body,60000),kind=x.type==="announcement"?"announcement":"article",images=Array.isArray(x.images)?x.images:[],portrait=x.authorPhoto||null;
  if(name.length<3||!validEmail(email)||title.length<4||body.length<30)return json({error:"أكمل الاسم والبريد والعنوان والنص (30 حرفاً على الأقل)."},400,o);
  if(images.length>4)return json({error:"يمكن إرفاق أربع صور للمقال كحد أقصى."},400,o);
  
  try{images.forEach(v=>decodeImage(v));if(portrait)decodeImage(portrait,1024*1024);}catch(err){return json({error:clean(err.message,200)},400,o);}
  const r=await env.DB.prepare("INSERT INTO articles(title_ar,body_ar,category,status,contributor_name,contributor_email,contributor_office) VALUES(?,?,?,'pending',?,?,?)").bind(title,body,kind,name,email,clean(x.office,120)).run(),id=r.meta.last_row_id;
  const saved=[];
  try{
   const imgs=await storeImages(images,env,id);saved.push(...imgs.map(x=>x.key));
   for(let i=0;i<imgs.length;i++){await env.DB.prepare("INSERT INTO article_images(article_id,image_url,alt_text,sort_order) VALUES(?,?,?,?)").bind(id,"/api/media/"+imgs[i].key,imgs[i].alt,i).run();}
   if(portrait){
    const pic=decodeImage(portrait,MAXIMG),key="authors/"+id+"/"+crypto.randomUUID();
    await env.DB.prepare("INSERT INTO media_files(media_key,content_type,data,owner_type,owner_id,alt_text) VALUES(?,?,?,'author',?,?)").bind(key,pic.type,Uint8Array.from(pic.raw,z=>z.charCodeAt(0)),id,pic.alt).run();
    saved.push(key);
    await env.DB.prepare("UPDATE articles SET author_photo_url=? WHERE id=?").bind("/api/media/"+key,id).run();
    await env.DB.prepare("INSERT INTO article_images(article_id,image_url,alt_text,sort_order) VALUES(?,?,?,-1)").bind(id,"/api/media/"+key,"صورة الكاتب").run();
   }
  }catch(err){
   await Promise.all(saved.map(key=>env.DB.prepare("DELETE FROM media_files WHERE media_key=?").bind(key).run().catch(()=>{})));
   await env.DB.prepare("DELETE FROM articles WHERE id=?").bind(id).run();
   throw err;
  }
  if(env.RESEND_API_KEY&&env.RESEND_FROM)fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:env.RESEND_FROM,to:[EMAIL],subject:"مساهمة جديدة: "+title,text:"الكاتب: "+name+"\nالبريد: "+email+"\nرقم المساهمة: "+id})}).catch(()=>{});
  return json({ok:true,id,message:"وصلت مساهمتك وهي قيد المراجعة ولن تنشر قبل الاعتماد."},201,o);
 }
 if(p.startsWith("/api/media/")&&req.method==="GET"){
  const key=p.slice(11);
  if(!/^[A-Za-z0-9/_-]+$/.test(key))return json({error:"غير موجود"},404,o);
  const row=await env.DB.prepare("SELECT m.content_type,m.data,m.owner_type,a.status FROM media_files m LEFT JOIN articles a ON a.id=m.owner_id WHERE m.media_key=?").bind(key).first();
  if(!row)return json({error:"غير موجود"},404,o);
  if(row.owner_type!=="cover"&&row.status!=="published"){
   const s=await session(req,env);
   if(!s)return json({error:"غير موجود"},404,o);
  }
  const h=new Headers({"content-type":row.content_type,"x-content-type-options":"nosniff","cache-control":row.status==="published"||row.owner_type==="cover"?"public, max-age=86400":"private, no-store"});
  return new Response(row.data,{headers:h});
 }
 if(p==="/api/articles"&&req.method==="GET"){const l=["ar","fr","en"].includes(u.searchParams.get("lang"))?u.searchParams.get("lang"):"ar",r=await env.DB.prepare("SELECT a.*,(SELECT json_group_array(json_object('url',image_url,'alt',alt_text)) FROM article_images i WHERE i.article_id=a.id AND i.sort_order>=0) imgs FROM articles a WHERE a.status='published' ORDER BY COALESCE(a.published_at,a.created_at) DESC LIMIT 60").all();return json({articles:(r.results||[]).map(a=>({id:a.id,title:a["title_"+l]||a.title_ar,content:a["body_"+l]||a.body_ar,category:a.category,author:a.contributor_name||"",author_photo_url:a.author_photo_url||"",office:a.contributor_office||"",published_at:a.published_at||a.created_at,images:JSON.parse(a.imgs||"[]")}))},200,o);}
 if(p==="/api/breaking-news"&&req.method==="GET"){const r=await env.DB.prepare("SELECT text_ar,text_fr,text_en,created_at FROM breaking_news WHERE is_active=1 ORDER BY created_at DESC LIMIT 5").all();return json({items:r.results||[]},200,o);}
 if(p==="/api/comments"&&req.method==="GET"){const r=await env.DB.prepare("SELECT id,full_name,body,created_at FROM comments WHERE status='approved' ORDER BY created_at DESC LIMIT 100").all();return json({comments:r.results||[]},200,o);}
 if(p==="/api/comments"&&req.method==="POST"){const x=await read(req),n=clean(x.fullName,100),e=clean(x.email,254).toLowerCase(),b=clean(x.body,2000);if(n.length<3||!validEmail(e)||b.length<3)return json({error:"بيانات التعليق غير مكتملة"},400,o);await env.DB.prepare("INSERT INTO comments(full_name,email,body,status) VALUES(?,?,?,'pending')").bind(n,e,b).run();return json({ok:true,message:"استلمنا التعليق وهو بانتظار المراجعة."},201,o);}
 if(p==="/api/admin/submissions"&&req.method==="GET"){if(!await admin(req,env))return json({error:"غير مصرح"},401,o);const r=await env.DB.prepare("SELECT a.id,a.title_ar,a.body_ar,a.category,a.status,a.contributor_name,a.contributor_email,a.contributor_office,a.author_photo_url,a.created_at,(SELECT json_group_array(json_object('url',image_url,'alt',alt_text)) FROM article_images i WHERE i.article_id=a.id AND i.sort_order>=0) imgs FROM articles a ORDER BY a.created_at DESC LIMIT 200").all();return json({items:(r.results||[]).map(a=>({...a,images:JSON.parse(a.imgs||"[]")}))},200,o);}
 if(p==="/api/admin/articles"&&req.method==="PATCH"){if(!await admin(req,env))return json({error:"غير مصرح"},401,o);const id=Number(u.searchParams.get("id")),x=await read(req),s=["draft","pending","published","rejected"].includes(x.status)?x.status:null;if(!Number.isInteger(id)||!s)return json({error:"طلب غير صالح"},400,o);await env.DB.prepare("UPDATE articles SET status=?,published_at=CASE WHEN ?='published' THEN datetime('now') ELSE NULL END WHERE id=?").bind(s,s,id).run();return json({ok:true},200,o);}
 if(p==="/api/admin/comments"&&req.method==="GET"){if(!await admin(req,env))return json({error:"غير مصرح"},401,o);const r=await env.DB.prepare("SELECT id,full_name,email,body,status,created_at FROM comments ORDER BY created_at DESC LIMIT 200").all();return json({items:r.results||[]},200,o);}
 if(p==="/api/admin/comments"&&req.method==="PATCH"){if(!await admin(req,env))return json({error:"غير مصرح"},401,o);const id=Number(u.searchParams.get("id")),x=await read(req),s=["approved","rejected"].includes(x.status)?x.status:null;if(!Number.isInteger(id)||!s)return json({error:"طلب غير صالح"},400,o);await env.DB.prepare("UPDATE comments SET status=?,reviewed_at=datetime('now') WHERE id=?").bind(s,id).run();return json({ok:true},200,o);}
 if(p==="/api/admin/breaking-news"&&req.method==="POST"){const s=await admin(req,env);if(!s)return json({error:"غير مصرح"},401,o);const x=await read(req),a=clean(x.ar,300);if(a.length<4)return json({error:"النص العربي مطلوب"},400,o);await env.DB.prepare("UPDATE breaking_news SET is_active=0").run();await env.DB.prepare("INSERT INTO breaking_news(text_ar,text_fr,text_en,is_active,approved_by) VALUES(?,?,?,1,?)").bind(a,clean(x.fr,300),clean(x.en,300),s.email).run();return json({ok:true},201,o);}
 if(p==="/api/admin/cover"&&req.method==="POST"){
  const s=await admin(req,env);if(!s)return json({error:"غير مصرح"},401,o);
  const x=await read(req),office=clean(x.office,160),wilaya=clean(x.wilaya,100),heads=Array.isArray(x.headlines)?x.headlines.slice(0,6).map(v=>clean(v,180)).filter(Boolean):[];
  if(!office||!wilaya)return json({error:"اسم المكتب والولاية مطلوبان"},400,o);
  let imageUrl=clean(x.imageUrl,500),storedKey="";
  if(x.coverImage){
   let pic;try{pic=decodeImage(x.coverImage,MAXIMG);}catch(err){return json({error:clean(err.message,200)},400,o);}
   storedKey="covers/"+crypto.randomUUID();
   await env.DB.prepare("INSERT INTO media_files(media_key,content_type,data,owner_type,owner_id,alt_text) VALUES(?,?,?,'cover',NULL,?)").bind(storedKey,pic.type,Uint8Array.from(pic.raw,z=>z.charCodeAt(0)),pic.alt).run();
   imageUrl="/api/media/"+storedKey;
  }
  try{
   await env.DB.prepare("INSERT INTO magazine_covers(office,wilaya,image_url,headlines_json,week_start,approved_by) VALUES(?,?,?,?,date('now','weekday 1','-7 days'),?)").bind(office,wilaya,imageUrl,JSON.stringify(heads),s.email).run();
  }catch(err){
   if(storedKey)await env.DB.prepare("DELETE FROM media_files WHERE media_key=?").bind(storedKey).run().catch(()=>{});
   throw err;
  }
  return json({ok:true},201,o);
 }
 if(p==="/api/cover"&&req.method==="GET"){const c=await env.DB.prepare("SELECT office,wilaya,image_url,headlines_json,week_start FROM magazine_covers ORDER BY id DESC LIMIT 1").first();return json({cover:c?{...c,headlines:JSON.parse(c.headlines_json||"[]")}:null},200,o);}
 return json({error:"المسار غير موجود"},404,o);
 }catch(e){return json({error:clean(e.message,280)||"خطأ داخلي"},500,o);}
}};