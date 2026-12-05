/* ANRSH MAGAZINE 2027 — discovery, search and date archive
   Reads only published article cards; never changes article records or API data. */
(()=> {
 "use strict";
 const lang=()=>document.documentElement.lang||"ar";
 const words={
  ar:{title:"استكشف أخبار المجلة",note:"اختر باباً لعرض مقالاته",all:"كل المقالات",top:"العودة إلى الأعلى",results:"المقالات المطابقة",archive:"أرشيف النشر",allDates:"كل التواريخ",count:"مقال",noDate:"بدون تاريخ"},
  fr:{title:"Explorer les actualités",note:"Choisissez une rubrique",all:"Tous les articles",top:"Retour en haut",results:"Articles correspondants",archive:"Archives",allDates:"Toutes les dates",count:"article(s)",noDate:"Sans date"},
  en:{title:"Explore magazine news",note:"Choose a section to browse",all:"All articles",top:"Back to top",results:"Matching articles",archive:"Publication archive",allDates:"All dates",count:"stories",noDate:"Undated"}
 };
 let selected="*",selectedMonth="*",query="",nav=null,lastLabels="";
 const root=document.getElementById("news");
 const live=()=>document.getElementById("liveArticles");
 const clean=s=>(s||"").trim().replace(/\s+/g," ");
 function cards(){return [...(live()?.querySelectorAll(".article-card")||[])];}
 function currentLabels(){return [...new Set(cards().map(card=>clean(card.querySelector(".label")?.textContent)).filter(Boolean))];}
 function monthKey(card){
  const raw=String(card.dataset.publishedAt||"").trim();
  const match=raw.match(/^(\d{4})[-/](\d{1,2})/);
  if(match){const month=Number(match[2]);return month>=1&&month<=12?match[1]+"-"+String(month).padStart(2,"0"):"";}
  const parsed=new Date(raw);return raw&&!Number.isNaN(parsed.getTime())?parsed.getFullYear()+"-"+String(parsed.getMonth()+1).padStart(2,"0"):"";
 }
 function availableMonths(){return [...new Set(cards().map(monthKey).filter(Boolean))].sort().reverse();}
 function monthLabel(key){
  const [year,month]=key.split("-").map(Number);
  const locale={ar:"ar-DZ",fr:"fr-FR",en:"en-GB"}[lang()]||"ar-DZ";
  try{return new Intl.DateTimeFormat(locale,{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(Date.UTC(year,month-1,1)));}catch(_){return key;}
 }
 function apply(){
  const list=cards();let shown=0;
  list.forEach(card=>{
   const label=clean(card.querySelector(".label")?.textContent);
   const matchesCategory=selected==="*"||label===selected;
   const matchesQuery=!query||card.textContent.toLocaleLowerCase().includes(query);
   const matchesMonth=selectedMonth==="*"||monthKey(card)===selectedMonth;
   card.hidden=!(matchesCategory&&matchesQuery&&matchesMonth);
   if(!card.hidden)shown++;
  });
  const status=document.getElementById("searchStatus");
  if(status&&(query||selectedMonth!=="*"||selected!=="*")){
   const w=words[lang()]||words.ar;status.textContent=w.results+": "+shown;
  }else if(status)status.textContent="";
  const count=nav?.querySelector(".anrsh-archive-count");
  if(count){const w=words[lang()]||words.ar;count.textContent=shown+" "+w.count;}
 }
 function makeButton(label,value){
  const button=document.createElement("button");button.type="button";button.className="anrsh-category-filter";button.textContent=label;button.dataset.category=value;
  button.setAttribute("aria-pressed",String(selected===value));
  button.addEventListener("click",()=>{
   selected=value;nav?.querySelectorAll(".anrsh-category-filter").forEach(item=>item.setAttribute("aria-pressed",String(item.dataset.category===selected)));apply();
  });
  return button;
 }
 function buildFilters(){
  if(!root)return;
  const labels=currentLabels(),months=availableMonths();
  const signature=labels.join("|")+"#"+months.join("|")+"#"+lang();
  if(nav&&signature===lastLabels)return;lastLabels=signature;
  const w=words[lang()]||words.ar,section=root.querySelector(".head");if(!section)return;
  if(!nav){
   nav=document.createElement("div");nav.className="anrsh-discovery";nav.setAttribute("aria-label",w.title);
   const head=document.createElement("div");head.className="anrsh-discovery-head";
   const title=document.createElement("h3");title.className="anrsh-discovery-title";
   const note=document.createElement("span");note.className="anrsh-discovery-note";head.append(title,note);
   const filters=document.createElement("div");filters.className="anrsh-category-filters";filters.setAttribute("role","group");
   const archive=document.createElement("div");archive.className="anrsh-archive-tools";
   const archiveLabel=document.createElement("label");archiveLabel.className="anrsh-archive-label";archiveLabel.textContent=w.archive;
   const select=document.createElement("select");select.className="anrsh-archive-select";select.setAttribute("aria-label",w.archive);
   const count=document.createElement("span");count.className="anrsh-archive-count";archive.append(archiveLabel,select,count);
   nav.append(head,filters,archive);section.after(nav);
  }
  nav.querySelector(".anrsh-discovery-title").textContent=w.title;nav.querySelector(".anrsh-discovery-note").textContent=w.note;
  const filters=nav.querySelector(".anrsh-category-filters");filters.replaceChildren();filters.append(makeButton(w.all,"*"));labels.forEach(label=>filters.append(makeButton(label,label)));
  if(selected!=="*"&&!labels.includes(selected))selected="*";
  filters.querySelectorAll("button").forEach(item=>item.setAttribute("aria-pressed",String(item.dataset.category===selected)));
  const select=nav.querySelector(".anrsh-archive-select"),previous=selectedMonth;select.replaceChildren();
  const all=document.createElement("option");all.value="*";all.textContent=w.allDates;select.append(all);
  months.forEach(key=>{const option=document.createElement("option");option.value=key;option.textContent=monthLabel(key);select.append(option);});
  if(selectedMonth!=="*"&&!months.includes(selectedMonth))selectedMonth="*";
  select.value=selectedMonth;select.onchange=()=>{selectedMonth=select.value;apply();};
  apply();
 }
 function setupSearch(){
  const input=document.getElementById("siteSearch");if(!input||input.dataset.discoveryReady==="1")return;
  input.dataset.discoveryReady="1";input.addEventListener("input",()=>{query=input.value.trim().toLocaleLowerCase();apply();});
 }
 function setupTopTools(){
  if(!document.querySelector(".anrsh-reading-progress")){const progress=document.createElement("div");progress.className="anrsh-reading-progress";progress.setAttribute("aria-hidden","true");const fill=document.createElement("span");progress.append(fill);document.body.append(progress);}
  if(!document.querySelector(".anrsh-top-button")){const button=document.createElement("button");button.type="button";button.className="anrsh-top-button";button.textContent="↑";button.setAttribute("aria-label",(words[lang()]||words.ar).top);button.addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));document.body.append(button);}
  const update=()=>{const max=document.documentElement.scrollHeight-window.innerHeight,amount=max>0?Math.min(100,Math.max(0,window.scrollY/max*100)):0;const fill=document.querySelector(".anrsh-reading-progress span");if(fill)fill.style.width=amount.toFixed(2)+"%";const button=document.querySelector(".anrsh-top-button");if(button)button.classList.toggle("is-visible",window.scrollY>550);};
  window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update,{passive:true});update();
 }
 function init(){
  setupSearch();setupTopTools();buildFilters();
  const target=live();if(target)new MutationObserver(()=>{buildFilters();apply();}).observe(target,{childList:true,subtree:true});
  new MutationObserver(()=>{
   lastLabels="";buildFilters();const button=document.querySelector(".anrsh-top-button");if(button)button.setAttribute("aria-label",(words[lang()]||words.ar).top);apply();
  }).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
