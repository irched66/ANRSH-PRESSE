/* ANRSH PRESSE — private editor analytics, read-only except aggregate article-view events */
(()=> {
 "use strict";
 const root=document.getElementById("chiefTools");
 if(!root || window.__ANRSH_AOC_2027__)return;
 window.__ANRSH_AOC_2027__=true;
 const token=()=>{try{return sessionStorage.getItem("anrsh_presse_editor_token")||""}catch(_){return ""}};
 const lang=()=>["ar","fr","en"].includes(document.documentElement.lang)?document.documentElement.lang:"ar";
 const labels={
  ar:{title:"مركز قيادة رئيس التحرير",sub:"متابعة الأداء وسلامة محتوى المجلة",refresh:"تحديث البيانات",visitors:"الزوار منذ بدء الإحصاء",today:"زوار اليوم",articles:"إجمالي المقالات",published:"المقالات المنشورة",images:"صور المقالات",videos:"الفيديوهات",comments:"التعليقات",pending:"تعليقات قيد المراجعة",views:"مرات قراءة المقالات",top:"المقالات الأكثر قراءة",none:"لم تُسجّل قراءات للمقالات بعد.",ok:"فحص قاعدة البيانات سليم",bad:"يحتاج فحص قاعدة البيانات",backup:"النسخ الاحتياطي: يُرجى الاحتفاظ بتصدير دوري مستقل من Cloudflare D1. هذا المركز يراقب المحتوى ولا ينشئ نسخة احتياطية تلقائياً.",error:"تعذر تحميل الإحصائيات. تحقق من تسجيل الدخول ثم أعد المحاولة.",checked:"آخر فحص"},
  fr:{title:"Centre de pilotage du rédacteur en chef",sub:"Suivi des performances et de l’intégrité du magazine",refresh:"Actualiser",visitors:"Visiteurs depuis le début",today:"Visiteurs aujourd’hui",articles:"Total des articles",published:"Articles publiés",images:"Images des articles",videos:"Vidéos",comments:"Commentaires",pending:"Commentaires en attente",views:"Lectures d’articles",top:"Articles les plus lus",none:"Aucune lecture enregistrée pour le moment.",ok:"Intégrité de la base vérifiée",bad:"Vérification de la base requise",backup:"Sauvegarde : conservez un export D1 indépendant et régulier. Ce centre surveille le contenu mais ne crée pas automatiquement une sauvegarde.",error:"Impossible de charger les statistiques. Vérifiez la connexion.",checked:"Dernier contrôle"},
  en:{title:"Editor-in-Chief Operations Center",sub:"Magazine performance and content integrity",refresh:"Refresh data",visitors:"Visitors since tracking began",today:"Today's visitors",articles:"Total articles",published:"Published articles",images:"Article images",videos:"Videos",comments:"Comments",pending:"Comments awaiting review",views:"Article reads",top:"Most-read articles",none:"No article reads recorded yet.",ok:"Database integrity check passed",bad:"Database integrity needs review",backup:"Backups: keep an independent, regular D1 export. This dashboard monitors content but does not automatically create backups.",error:"Could not load analytics. Check your editor session and retry.",checked:"Last check"}
 };
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 const panel=el("section");panel.id="anrsh-operations-center";
 const head=el("div","aoc-head");
 const heading=el("div");heading.append(el("h2","",labels.ar.title),el("p","",labels.ar.sub));
 const refresh=el("button","aoc-refresh",labels.ar.refresh);refresh.type="button";
 head.append(heading,refresh);
 const status=el("div");status.style.marginTop="12px";
 const grid=el("div","aoc-grid");
 const top=el("div","aoc-top");top.append(el("h3","",labels.ar.top));
 const foot=el("div","aoc-foot",labels.ar.backup);
 panel.append(head,status,grid,top,foot);
 root.insertBefore(panel,root.firstChild);
 function setLanguage(){
  const t=labels[lang()]||labels.ar;
  heading.querySelector("h2").textContent=t.title;heading.querySelector("p").textContent=t.sub;refresh.textContent=t.refresh;
  top.querySelector("h3").textContent=t.top;foot.textContent=t.backup;
 }
 async function load(){
  setLanguage();
  if(!token()){status.textContent=labels[lang()].error;status.className="aoc-error";return}
  refresh.disabled=true;refresh.textContent=lang()==="ar"?"جارٍ التحديث…":"Loading…";
  try{
   const response=await fetch((window.ANRSH_API||"https://anrsh-presse-api.irched2521.workers.dev")+"/api/admin/overview",{headers:{Authorization:"Bearer "+token()}});
   const data=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(data.error||"Unauthorized");
   const t=labels[lang()]||labels.ar;
   const values=[[t.visitors,data.visitors],[t.today,data.visitors_today],[t.articles,data.articles_total],[t.published,data.articles_published],[t.images,data.images],[t.videos,data.videos],[t.comments,data.comments_total],[t.pending,data.comments_pending],[t.views,data.article_views]];
   grid.replaceChildren(...values.map(([label,value])=>{const box=el("div","aoc-stat");box.append(el("small","",label),el("strong","",Number(value||0).toLocaleString(lang()==="ar"?"ar-DZ":lang()==="fr"?"fr-FR":"en-US")));return box}));
   const healthy=data.archive_integrity==="ok";
   status.className="";status.replaceChildren();
   const badge=el("span","aoc-status"+(healthy?"":" bad"),"● "+(healthy?t.ok:t.bad));
   const checked=el("small","",t.checked+": "+new Date(data.checked_at||Date.now()).toLocaleString(lang()==="ar"?"ar-DZ":lang()==="fr"?"fr-FR":"en-GB"));
   status.append(badge,document.createTextNode(" "),checked);
   const list=el("ol");
   (data.top_articles||[]).forEach(item=>{const li=el("li","",(item.title_ar||("Article #"+item.id))+" — "+Number(item.views||0).toLocaleString()+" "+(lang()==="ar"?"قراءة":lang()==="fr"?"lectures":"reads"));list.append(li)});
   if(!list.children.length)list.append(el("li","",t.none));
   top.replaceChildren(el("h3","",t.top),list);
  }catch(error){status.className="aoc-error";status.textContent=labels[lang()].error;grid.replaceChildren();top.replaceChildren(el("h3","",labels[lang()].top));}
  finally{refresh.disabled=false;refresh.textContent=(labels[lang()]||labels.ar).refresh}
 }
 refresh.addEventListener("click",load);
 const observer=new MutationObserver(()=>{if(getComputedStyle(root).display!=="none"&&token()&&!panel.dataset.loaded){panel.dataset.loaded="1";load()}});
 observer.observe(root,{attributes:true,attributeFilter:["style","class"]});
 document.addEventListener("click",event=>{if(event.target.closest("#loginOpen"))panel.dataset.loaded="";});
 document.addEventListener("anrsh:editor-ready",()=>{panel.dataset.loaded="1";load()});
 document.addEventListener("click",event=>{if(event.target.closest(".langs button,.mast-langs button"))setTimeout(setLanguage,50)});
 setLanguage();
})();
