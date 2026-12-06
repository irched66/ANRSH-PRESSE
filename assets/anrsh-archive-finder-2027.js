/* ANRSH PRESSE — Smart Archive Finder 2027 (local, privacy-friendly) */
(()=>{"use strict";
if(window.__ANRSH_ARCHIVE_FINDER__)return;window.__ANRSH_ARCHIVE_FINDER__=true;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const dict={
 ar:{title:"مساعد البحث الذكي",sub:"ابحث في الأخبار والمقالات والأرشيف والخدمات المنشورة داخل المجلة.",ph:"اكتب موضوعاً أو كلمة مفتاحية…",go:"بحث",empty:"اكتب كلمة للبدء في البحث داخل محتوى المجلة.",none:"لم نعثر على نتيجة مطابقة. جرّب كلمة أخرى.",results:"نتائج البحث",all:"كل المحتوى",suggest:["التقاعد","سوناطراك","الخدمات الاجتماعية","الذاكرة التاريخية","التضامن"]},
 fr:{title:"Recherche intelligente",sub:"Recherchez dans les actualités, articles, archives et services publiés.",ph:"Saisissez un sujet ou un mot-clé…",go:"Rechercher",empty:"Saisissez un mot pour explorer le magazine.",none:"Aucun résultat correspondant. Essayez un autre terme.",results:"Résultats",all:"Tout le contenu",suggest:["Retraite","Sonatrach","Services sociaux","Mémoire historique","Solidarité"]},
 en:{title:"Smart archive search",sub:"Search published news, articles, archives and services across the magazine.",ph:"Enter a topic or keyword…",go:"Search",empty:"Type a keyword to explore the magazine.",none:"No matching result. Try another keyword.",results:"Search results",all:"All content",suggest:["Retirement","Sonatrach","Social services","History","Solidarity"]}
};
const lang=()=>dict[(document.documentElement.lang||"ar").slice(0,2)]||dict.ar;
const panel=document.createElement("section");panel.className="anrsh-archive-finder";panel.innerHTML='<div class="af-top"><div><small>ANRSH • DIGITAL LIBRARY</small><h2></h2><p></p></div><span class="af-badge">2027</span></div><form class="af-form"><input type="search" autocomplete="off"><button type="submit"></button></form><div class="af-chips"></div><div class="af-output" aria-live="polite"></div>';
const style=document.createElement("style");style.textContent=`
.anrsh-archive-finder{margin:18px 0 26px;padding:20px;border-radius:16px;border:1px solid #f28c28;background:linear-gradient(125deg,#102b42,#17324d 65%,#24465c);color:#fff;box-shadow:0 12px 30px #102b4222}
.anrsh-archive-finder .af-top{display:flex;justify-content:space-between;gap:12px;align-items:center}.anrsh-archive-finder small{color:#ffbd72;font-weight:800;letter-spacing:1px}.anrsh-archive-finder h2{margin:4px 0;color:#fff;font-size:23px}.anrsh-archive-finder p{margin:0;color:#d9e3eb;font-size:13px}.anrsh-archive-finder .af-badge{border:1px solid #f28c28;border-radius:30px;padding:7px 12px;color:#ffbd72;font-weight:bold}
.anrsh-archive-finder .af-form{display:flex;gap:8px;margin-top:16px}.anrsh-archive-finder input{min-width:0;flex:1;border:1px solid #9fb1bd;border-radius:9px;padding:12px 14px;font:inherit;background:#fff;color:#17324d}.anrsh-archive-finder button{border:0;border-radius:9px;background:#f28c28;color:#17324d;padding:10px 18px;font-weight:800;cursor:pointer}.anrsh-archive-finder .af-chips{display:flex;gap:7px;flex-wrap:wrap;margin-top:11px}.anrsh-archive-finder .af-chips button{border:1px solid #ffffff55;background:#ffffff12;color:#fff;padding:6px 11px;font-size:12px}.anrsh-archive-finder .af-output{margin-top:13px;display:grid;gap:8px}.anrsh-archive-finder .af-result{display:block;width:100%;text-align:start;border:1px solid #ffffff2b;border-radius:10px;padding:11px 13px;background:#ffffff10;color:#fff}.anrsh-archive-finder .af-result strong{display:block;color:#ffbd72;margin-bottom:3px}.anrsh-archive-finder .af-result span{font-size:12px;color:#e1e8ed;line-height:1.6}.anrsh-archive-finder .af-empty{font-size:13px;color:#d9e3eb;padding:8px 2px}
@media(max-width:560px){.anrsh-archive-finder{padding:15px}.anrsh-archive-finder .af-form{flex-direction:column}.anrsh-archive-finder .af-form button{width:100%}}
`;document.head.appendChild(style);
const tools=$(".toolsbar");if(tools)tools.insertAdjacentElement("afterend",panel);
const form=$(".af-form",panel),input=$("input",form),out=$(".af-output",panel),chips=$(".af-chips",panel);
const mainSearch=$("#siteSearch");
if(mainSearch){
 const bridge=()=>{input.value=mainSearch.value;search(input.value);};
 mainSearch.addEventListener("input",bridge);
 mainSearch.addEventListener("search",bridge);
 mainSearch.addEventListener("change",bridge);
 mainSearch.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();bridge();panel.scrollIntoView({behavior:"smooth",block:"nearest"});}});
}
let records=[];
function collect(){
 const selectors=["#news .card","#sections .card","#memory .feature-card","#voice .feature-card","#library .feature-card","#cnr .card",".article-card","#sonatrach-retirees .feature-card","#social-offices .feature-card"];
 const seen=new Set();records=[];
 $$(selectors.join(",")).forEach(el=>{
  if(seen.has(el)||!el.textContent.trim())return;seen.add(el);
  const title=el.querySelector("h2,h3,h4,.article-title-button,strong")?.textContent.trim()||el.textContent.trim().slice(0,95);
  const body=el.textContent.trim().replace(/\s+/g," ").slice(0,650);
  if(title)records.push({el,title,body,hay:(title+" "+body).toLocaleLowerCase()});
 });
}
function render(){
 const d=lang();panel.querySelector("h2").textContent=d.title;panel.querySelector(".af-top p").textContent=d.sub;input.placeholder=d.ph;form.querySelector("button").textContent=d.go;
 chips.innerHTML="";d.suggest.forEach(word=>{const b=document.createElement("button");b.type="button";b.textContent=word;b.onclick=()=>{input.value=word;search(word)};chips.appendChild(b)});
 if(!input.value.trim())out.innerHTML='<div class="af-empty">'+d.empty+'</div>';
}
function search(q){
 collect();const d=lang(),term=q.trim().toLocaleLowerCase();
 if(!term){render();return}
 const terms=term.split(/\s+/).filter(Boolean);
 const found=records.map(r=>({...r,score:terms.reduce((n,t)=>n+(r.title.toLocaleLowerCase().includes(t)?4:r.hay.includes(t)?1:0),0)})).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).slice(0,12);
 out.innerHTML="";
 if(!found.length){const p=document.createElement("div");p.className="af-empty";p.textContent=d.none;out.appendChild(p);return}
 const label=document.createElement("div");label.className="af-empty";label.textContent=d.results+" • "+found.length;out.appendChild(label);
 found.forEach(r=>{const b=document.createElement("button");b.type="button";b.className="af-result";const s=document.createElement("strong"),p=document.createElement("span");s.textContent=r.title;p.textContent=r.body.slice(0,190);b.append(s,p);b.onclick=()=>{const article=r.el.querySelector(".article-title-button");if(article)article.click();else{r.el.hidden=false;r.el.scrollIntoView({behavior:"smooth",block:"center"});r.el.animate([{outline:"3px solid #f28c28"},{outline:"0 solid transparent"}],{duration:1500})}};out.appendChild(b)});
}
form.addEventListener("submit",e=>{e.preventDefault();search(input.value)});
input.addEventListener("input",()=>search(input.value));
// Deliberately no document-wide MutationObserver here: search() updates its own result panel.
// Observing the whole body caused an endless mutation/search loop and froze typing.
document.addEventListener("click",e=>{if(e.target.closest(".langs button,.mast-langs button"))setTimeout(render,80)});
render();
})();