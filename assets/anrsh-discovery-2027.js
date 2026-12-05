/* ANRSH MAGAZINE 2027 — safe, additive discovery tools
   Reads only the already-published article cards. Does not modify article data or API records. */
(()=> {
 "use strict";
 const lang=()=>document.documentElement.lang||"ar";
 const words={
  ar:{title:"استكشف أخبار المجلة",note:"اختر باباً لعرض مقالاته",all:"كل المقالات",top:"العودة إلى الأعلى",results:"المقالات المطابقة"},
  fr:{title:"Explorer les actualités",note:"Choisissez une rubrique",all:"Tous les articles",top:"Retour en haut",results:"Articles correspondants"},
  en:{title:"Explore magazine news",note:"Choose a section to browse",all:"All articles",top:"Back to top",results:"Matching articles"}
 };
 let selected="*";
 let query="";
 let nav=null;
 let lastLabels="";
 const root=document.getElementById("news");
 const live=()=>document.getElementById("liveArticles");
 const clean=s=>(s||"").trim().replace(/\s+/g," ");
 function cards(){return [...(live()?.querySelectorAll(".article-card")||[])];}
 function currentLabels(){
  return [...new Set(cards().map(card=>clean(card.querySelector(".label")?.textContent)).filter(Boolean))];
 }
 function apply(){
  const list=cards();
  let shown=0;
  list.forEach(card=>{
   const label=clean(card.querySelector(".label")?.textContent);
   const matchesCategory=selected==="*"||label===selected;
   const matchesQuery=!query||card.textContent.toLocaleLowerCase().includes(query);
   card.hidden=!(matchesCategory&&matchesQuery);
   if(!card.hidden)shown++;
  });
  const status=document.getElementById("searchStatus");
  if(status&&query){
   const w=words[lang()]||words.ar;
   status.textContent=w.results+": "+shown;
  }
 }
 function makeButton(label,value,all=false){
  const button=document.createElement("button");
  button.type="button";button.className="anrsh-category-filter";
  button.textContent=label;button.dataset.category=value;
  button.setAttribute("aria-pressed",String(selected===value));
  button.addEventListener("click",()=>{
   selected=value;
   nav?.querySelectorAll("button").forEach(item=>item.setAttribute("aria-pressed",String(item.dataset.category===selected)));
   apply();
  });
  return button;
 }
 function buildFilters(){
  if(!root)return;
  const labels=currentLabels();
  const signature=labels.join("|")+"|"+lang();
  if(nav&&signature===lastLabels)return;
  lastLabels=signature;
  const w=words[lang()]||words.ar;
  const section=root.querySelector(".head");
  if(!section)return;
  if(!nav){
   nav=document.createElement("div");nav.className="anrsh-discovery";
   nav.setAttribute("aria-label",w.title);
   const head=document.createElement("div");head.className="anrsh-discovery-head";
   const title=document.createElement("h3");title.className="anrsh-discovery-title";
   const note=document.createElement("span");note.className="anrsh-discovery-note";
   head.append(title,note);
   const filters=document.createElement("div");filters.className="anrsh-category-filters";filters.setAttribute("role","group");
   nav.append(head,filters);
   section.after(nav);
  }
  nav.querySelector(".anrsh-discovery-title").textContent=w.title;
  nav.querySelector(".anrsh-discovery-note").textContent=w.note;
  const filters=nav.querySelector(".anrsh-category-filters");
  filters.replaceChildren();
  filters.append(makeButton(w.all,"*"));
  labels.forEach(label=>filters.append(makeButton(label,label)));
  if(selected!=="*"&&!labels.includes(selected))selected="*";
  filters.querySelectorAll("button").forEach(item=>item.setAttribute("aria-pressed",String(item.dataset.category===selected)));
  apply();
 }
 function setupSearch(){
  const input=document.getElementById("siteSearch");
  if(!input||input.dataset.discoveryReady==="1")return;
  input.dataset.discoveryReady="1";
  input.addEventListener("input",()=>{
   query=input.value.trim().toLocaleLowerCase();
   apply();
  });
 }
 function setupTopTools(){
  if(!document.querySelector(".anrsh-reading-progress")){
   const progress=document.createElement("div");progress.className="anrsh-reading-progress";progress.setAttribute("aria-hidden","true");
   const fill=document.createElement("span");progress.append(fill);document.body.append(progress);
  }
  if(!document.querySelector(".anrsh-top-button")){
   const button=document.createElement("button");button.type="button";button.className="anrsh-top-button";button.textContent="↑";
   button.setAttribute("aria-label",(words[lang()]||words.ar).top);
   button.addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));
   document.body.append(button);
  }
  const update=()=>{
   const max=document.documentElement.scrollHeight-window.innerHeight;
   const amount=max>0?Math.min(100,Math.max(0,window.scrollY/max*100)):0;
   const fill=document.querySelector(".anrsh-reading-progress span");
   if(fill)fill.style.width=amount.toFixed(2)+"%";
   const button=document.querySelector(".anrsh-top-button");
   if(button)button.classList.toggle("is-visible",window.scrollY>550);
  };
  window.addEventListener("scroll",update,{passive:true});
  window.addEventListener("resize",update,{passive:true});
  update();
 }
 function init(){
  setupSearch();setupTopTools();buildFilters();
  const target=live();
  if(target){
   new MutationObserver(()=>buildFilters()).observe(target,{childList:true,subtree:true});
  }
  const languageObserver=new MutationObserver(()=>{
   lastLabels="";buildFilters();
   const button=document.querySelector(".anrsh-top-button");
   if(button)button.setAttribute("aria-label",(words[lang()]||words.ar).top);
   apply();
  });
  languageObserver.observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
