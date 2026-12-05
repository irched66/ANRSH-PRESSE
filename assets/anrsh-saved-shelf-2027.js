/* ANRSH PRESSE 2027 — personal saved-article shelf */
(()=> {
 "use strict";
 const KEY="anrsh_presse_saved_reading_v1";
 const words={
  ar:{button:"☆ مقالاتي المحفوظة",title:"قائمة القراءة المحفوظة",empty:"لم تحفظ أي مقال بعد. افتح مقالاً واضغط «حفظ للقراءة».",open:"فتح المقال",remove:"إزالة",close:"إغلاق",removed:"تمت إزالة المقال من قائمتك"},
  fr:{button:"☆ Mes articles enregistrés",title:"Ma liste de lecture",empty:"Aucun article enregistré. Ouvrez un article et choisissez Enregistrer.",open:"Ouvrir",remove:"Retirer",close:"Fermer",removed:"Article retiré de votre liste"},
  en:{button:"☆ My saved articles",title:"My reading list",empty:"No saved articles yet. Open a story and choose Save article.",open:"Open story",remove:"Remove",close:"Close",removed:"Article removed from your list"}
 };
 const lang=()=>words[document.documentElement.lang]||words.ar;
 const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(v)?v:[]}catch(_){return[]}};
 const write=v=>{try{localStorage.setItem(KEY,JSON.stringify(v));return true}catch(_){return false}};
 let modal=null,trigger=null;
 function ensure(){
  const bar=document.querySelector("main.wrap .toolsbar");if(!bar)return;
  if(!trigger){trigger=document.createElement("button");trigger.type="button";trigger.className="anrsh-saved-trigger";trigger.addEventListener("click",open);bar.append(trigger);}
  if(!modal){
   modal=document.createElement("div");modal.id="anrsh-saved-shelf";modal.hidden=true;modal.setAttribute("role","dialog");modal.setAttribute("aria-modal","true");
   modal.innerHTML='<section class="anrsh-saved-panel"><header class="anrsh-saved-head"><h2></h2><button type="button" class="anrsh-saved-close" aria-label="Close">×</button></header><div class="anrsh-saved-list"></div></section>';
   document.body.append(modal);
   modal.querySelector(".anrsh-saved-close").addEventListener("click",close);
   modal.addEventListener("click",e=>{if(e.target===modal)close()});
   document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden)close()});
  }
  refresh();
 }
 function refresh(){
  if(!trigger||!modal)return;
  const w=lang(),items=read();
  trigger.innerHTML="";trigger.append(document.createTextNode(w.button+" "));
  const count=document.createElement("span");count.textContent=String(items.length);trigger.append(count);
  modal.querySelector("h2").textContent=w.title;
  modal.querySelector(".anrsh-saved-close").setAttribute("aria-label",w.close);
  const list=modal.querySelector(".anrsh-saved-list");list.replaceChildren();
  if(!items.length){const empty=document.createElement("div");empty.className="anrsh-saved-empty";empty.textContent=w.empty;list.append(empty);return;}
  items.forEach(item=>{
   const row=document.createElement("div");row.className="anrsh-saved-row";
   const open=document.createElement("button");open.type="button";open.className="anrsh-saved-open";open.textContent=item.title||"ANRSH PRESSE";
   const small=document.createElement("small");small.textContent=item.date||"";open.append(small);
   open.addEventListener("click",()=>{
    close();
    const card=[...document.querySelectorAll("#liveArticles .article-card")].find(c=>(c.querySelector(".article-title-button")?.textContent||"").trim()===(item.title||"").trim());
    if(card){card.querySelector(".article-title-button")?.click();return;}
    if(item.url)location.href=item.url;
   });
   const remove=document.createElement("button");remove.type="button";remove.className="anrsh-saved-remove";remove.textContent=w.remove;
   remove.addEventListener("click",()=>{write(read().filter(x=>x.id!==item.id));refresh();});
   row.append(open,remove);list.append(row);
  });
 }
 function open(){refresh();modal.hidden=false;modal.querySelector(".anrsh-saved-close").focus();document.body.style.overflow="hidden";}
 function close(){if(modal){modal.hidden=true;document.body.style.overflow="";}}
 function init(){
  ensure();
  new MutationObserver(()=>{if(!trigger||!trigger.isConnected){trigger=null;ensure()}else refresh()}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  window.addEventListener("storage",refresh);
  window.addEventListener("anrsh:saved-updated",refresh);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
