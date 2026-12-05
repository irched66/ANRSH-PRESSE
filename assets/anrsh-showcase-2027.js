/* ANRSH PRESSE 2027 — dynamic editorial showcase
   Uses only published article cards already rendered by the magazine. */
(()=> {
 "use strict";
 const labels={
  ar:{kicker:"ANRSH PRESSE · مختارات المجلة",title:"من صفحات المجلة",sub:"أبرز المقالات المنشورة والمعتمدة",featured:"اختيار المجلة",read:"اقرأ المقال"},
  fr:{kicker:"ANRSH PRESSE · SÉLECTION",title:"À la une du magazine",sub:"Articles publiés et validés",featured:"À la une",read:"Lire l’article"},
  en:{kicker:"ANRSH PRESSE · EDITOR'S PICKS",title:"From the magazine",sub:"Published and approved stories",featured:"Featured story",read:"Read story"}
 };
 const lang=()=>labels[document.documentElement.lang]||labels.ar;
 let section=null,lastSignature="";
 function ensure(){
  const cover=document.querySelector("main.wrap .cover");
  if(!cover)return null;
  if(section?.isConnected)return section;
  section=document.createElement("section");section.className="anrsh-showcase";section.id="anrsh-editorial-showcase";
  section.innerHTML='<div class="anrsh-showcase-head"><div><p class="anrsh-showcase-kicker"></p><h2 class="anrsh-showcase-title"></h2><p class="anrsh-showcase-sub"></p></div></div><div class="anrsh-showcase-grid"><div class="anrsh-showcase-lead" role="button" tabindex="0"></div><div class="anrsh-showcase-list"></div></div>';
  cover.after(section);return section;
 }
 function refresh(){
  const root=ensure();if(!root)return;
  const w=lang(),cards=[...(document.querySelectorAll("#liveArticles .article-card"))];
  const signature=document.documentElement.lang+"|"+cards.map(c=>c.querySelector(".article-title-button")?.textContent||"").join("|");
  if(signature===lastSignature)return;lastSignature=signature;
  root.querySelector(".anrsh-showcase-kicker").textContent=w.kicker;
  root.querySelector(".anrsh-showcase-title").textContent=w.title;
  root.querySelector(".anrsh-showcase-sub").textContent=w.sub;
  const lead=root.querySelector(".anrsh-showcase-lead"),list=root.querySelector(".anrsh-showcase-list");
  lead.replaceChildren();list.replaceChildren();
  if(!cards.length){const empty=document.createElement("div");empty.className="anrsh-showcase-empty";empty.textContent=w.sub;lead.replaceWith(empty);root.querySelector(".anrsh-showcase-grid").replaceChildren(empty);return;}
  const makeOpen=card=>()=>card.querySelector(".article-title-button")?.click();
  const first=cards[0],firstTitle=first.querySelector(".article-title-button")?.textContent||"";
  const firstImg=first.querySelector(".article-card-image img")?.src;
  if(firstImg){const img=document.createElement("img");img.src=firstImg;img.alt=firstTitle;img.loading="lazy";lead.append(img);}
  const copy=document.createElement("div");copy.className="anrsh-showcase-lead-copy";
  const tag=document.createElement("span");tag.className="anrsh-showcase-tag";tag.textContent=w.featured;
  const title=document.createElement("h3");title.textContent=firstTitle;
  const excerpt=document.createElement("p");excerpt.textContent=first.querySelector(".article-excerpt")?.textContent||"";
  copy.append(tag,title,excerpt);lead.append(copy);lead.onclick=makeOpen(first);
  lead.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();makeOpen(first)();}};
  cards.slice(1,4).forEach(card=>{
   const button=document.createElement("button");button.type="button";button.className="anrsh-showcase-item";
   const img=card.querySelector(".article-card-image img");
   if(img){const thumb=document.createElement("img");thumb.src=img.src;thumb.alt="";thumb.loading="lazy";button.append(thumb);}
   else{const placeholder=document.createElement("span");placeholder.textContent="ANRSH";placeholder.style.cssText="display:grid;place-items:center;width:92px;height:76px;border-radius:9px;background:#e9eee8;color:#174d40;font-weight:900";button.append(placeholder);}
   const text=document.createElement("span"),strong=document.createElement("strong"),small=document.createElement("small");
   strong.textContent=card.querySelector(".article-title-button")?.textContent||"";
   small.textContent=card.querySelector(".label")?.textContent||"";
   text.append(strong,small);button.append(text);button.addEventListener("click",makeOpen(card));list.append(button);
  });
 }
 function init(){
  refresh();
  const target=document.getElementById("liveArticles");
  if(target)new MutationObserver(()=>refresh()).observe(target,{childList:true,subtree:true});
  new MutationObserver(()=>{lastSignature="";refresh()}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
