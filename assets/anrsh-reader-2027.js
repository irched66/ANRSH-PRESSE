/* ANRSH PRESSE 2027 — focused reading, bookmarks and print tools
   Additive reader layer. It does not change articles, media, comments, APIs or editor data. */
(()=> {
 "use strict";
 const KEY="anrsh_presse_saved_reading_v1";
 const words={
  ar:{focus:"◎ وضع القراءة المركّزة",exit:"↗ إنهاء التركيز",save:"☆ حفظ للقراءة",saved:"★ محفوظ",smaller:"A−",larger:"A+",print:"طباعة المقال",share:"مشاركة المقال",time:"دقيقة قراءة تقريباً",savedToast:"حُفظ المقال في قائمة قراءتك",removedToast:"أزيل المقال من قائمة القراءة",saveError:"تعذر الحفظ على هذا الجهاز"},
  fr:{focus:"◎ Lecture concentrée",exit:"↗ Quitter la concentration",save:"☆ Enregistrer",saved:"★ Enregistré",smaller:"A−",larger:"A+",print:"Imprimer l’article",share:"Partager l’article",time:"min de lecture",savedToast:"Article ajouté à votre liste",removedToast:"Article retiré de votre liste",saveError:"Enregistrement impossible sur cet appareil"},
  en:{focus:"◎ Focus reading",exit:"↗ Exit focus",save:"☆ Save article",saved:"★ Saved",smaller:"A−",larger:"A+",print:"Print article",share:"Share article",time:"min read",savedToast:"Article saved to your reading list",removedToast:"Article removed from your reading list",saveError:"Could not save on this device"}
 };
 const lang=()=>["ar","fr","en"].includes(document.documentElement.lang)?document.documentElement.lang:"ar";
 const t=()=>words[lang()];
 const setText=(node,value)=>{if(node&&node.textContent!==value)node.textContent=value;};
 const readSaved=()=>{try{const x=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(x)?x:[]}catch(_){return[]}};
 const writeSaved=x=>{try{localStorage.setItem(KEY,JSON.stringify(x));return true}catch(_){return false}};
 const notify=message=>{let box=document.getElementById("anrsh-reader-toast");if(!box){box=document.createElement("div");box.id="anrsh-reader-toast";box.setAttribute("role","status");box.style.cssText="position:fixed;z-index:12000;bottom:22px;left:50%;transform:translateX(-50%);max-width:90vw;padding:11px 18px;border-radius:30px;background:#102f28;color:white;box-shadow:0 8px 28px #0003;font:700 13px Tahoma,Arial,sans-serif;opacity:0;transition:opacity .2s;pointer-events:none";document.body.append(box)}box.textContent=message;box.style.opacity="1";clearTimeout(notify.timer);notify.timer=setTimeout(()=>box.style.opacity="0",2200)};
 let activePage=null;
 function setup(){
  const page=document.getElementById("articleReadingPage");
  if(!page||!page.classList.contains("show"))return;
  const title=(document.getElementById("articleHeroTitle")?.textContent||"").trim();
  if(!title)return;
  const body=document.getElementById("articleHeroBody");
  const content=page.querySelector(".article-reading-content");
  if(!content||!body)return;
  const date=(document.getElementById("articleHeroDate")?.textContent||"").trim();
  const id=title+"|"+date;
  let tools=content.querySelector(".anrsh-reader-tools");
  if(!tools){
   tools=document.createElement("div");tools.className="anrsh-reader-tools";tools.setAttribute("aria-label","أدوات القراءة");
   const focus=document.createElement("button");focus.type="button";focus.dataset.action="focus";
   const smaller=document.createElement("button");smaller.type="button";smaller.dataset.action="smaller";
   const larger=document.createElement("button");larger.type="button";larger.dataset.action="larger";
   const save=document.createElement("button");save.type="button";save.dataset.action="save";
   const print=document.createElement("button");print.type="button";print.dataset.action="print";
   const share=document.createElement("button");share.type="button";share.dataset.action="share";
   const time=document.createElement("span");time.className="anrsh-reading-time";
   tools.append(focus,smaller,larger,save,print,share,time);
   content.insertBefore(tools,body);
   tools.addEventListener("click",event=>{
    const button=event.target.closest("button[data-action]");if(!button)return;
    const action=button.dataset.action;
    if(action==="focus"){page.classList.toggle("anrsh-focus-mode");button.setAttribute("aria-pressed",String(page.classList.contains("anrsh-focus-mode")));button.textContent=page.classList.contains("anrsh-focus-mode")?t().exit:t().focus}
    if(action==="smaller"||action==="larger"){const current=parseFloat(getComputedStyle(body).fontSize)||16;body.style.setProperty("--anrsh-reader-size",Math.max(14,Math.min(25,current+(action==="larger"?2:-2)))+"px")}
    if(action==="save"){
     const list=readSaved(),index=list.findIndex(item=>item.id===id);
     if(index>=0){list.splice(index,1);if(writeSaved(list)){window.dispatchEvent(new Event("anrsh:saved-updated"));notify(t().removedToast)}else notify(t().saveError)}
     else{list.unshift({id,title,date,url:location.origin+location.pathname+"#news",savedAt:new Date().toISOString()});if(writeSaved(list)){window.dispatchEvent(new Event("anrsh:saved-updated"));notify(t().savedToast)}else notify(t().saveError)}
     setText(button,readSaved().some(item=>item.id===id)?t().saved:t().save);button.setAttribute("aria-pressed",String(readSaved().some(item=>item.id===id)));
    }
    if(action==="print")window.print();
    if(action==="share"){
     const summary=(body.textContent||"").trim().replace(/\s+/g," ").slice(0,260);
     const payload={title,text:title+(summary?" — "+summary:""),url:location.origin+location.pathname+"#news"};
     if(navigator.share){navigator.share(payload).catch(error=>{if(error?.name!=="AbortError")notify(t().share);});}
     else if(navigator.clipboard?.writeText){navigator.clipboard.writeText(payload.text+" "+payload.url).then(()=>notify(lang()==="ar"?"تم نسخ رابط المشاركة":lang()==="fr"?"Lien copié":"Share link copied")).catch(()=>notify(t().share));}
     else notify(t().share);
    }
   });
  }
  const count=(body.textContent||"").trim().split(/\s+/).filter(Boolean).length;
  const minutes=Math.max(1,Math.ceil(count/200));
  setText(tools.querySelector(".anrsh-reading-time"),"◷ "+minutes+" "+t().time);
  const saved=readSaved().some(item=>item.id===id);
  const save=tools.querySelector('[data-action="save"]');
  setText(save,saved?t().saved:t().save);save.setAttribute("aria-pressed",String(saved));
  setText(tools.querySelector('[data-action="focus"]'),page.classList.contains("anrsh-focus-mode")?t().exit:t().focus);
  tools.querySelector('[data-action="focus"]').setAttribute("aria-pressed",String(page.classList.contains("anrsh-focus-mode")));
  setText(tools.querySelector('[data-action="smaller"]'),t().smaller);
  setText(tools.querySelector('[data-action="larger"]'),t().larger);
  setText(tools.querySelector('[data-action="print"]'),"⎙ "+t().print);
  setText(tools.querySelector('[data-action="share"]'),"↗ "+t().share);
  if(activePage!==page){activePage=page;page.scrollTop=0}
 }
 function init(){
  const observer=new MutationObserver(()=>setup());
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class","lang"]});
  setup();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
