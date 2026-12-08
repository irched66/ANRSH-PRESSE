(()=>{"use strict";
const photos=[
["./assets/FB_IMG_1796731508918.jpg","مشاهد من الجزائر","Vues d’Algérie","Scenes of Algeria"],
["./assets/Gemini_Generated_Image_u5wea4u5wea4u5we.jpeg","جمال الطبيعة الجزائرية","Beauté de la nature algérienne","Algerian natural beauty"],
["./assets/images%20(18).jpeg","ذاكرة المدن الجزائرية","Mémoire des villes algériennes","Memories of Algerian cities"],
["./assets/president-portrait.svg","من ذاكرة الجمعية","Mémoire de l’association","Association memories"],
["./assets/editor-allaoua.webp","من ذاكرة المجلة","Mémoire du magazine","Magazine memories"],
["./assets/issue-01-cover.svg","العدد الأول من المجلة","Premier numéro du magazine","Magazine first issue"]
];
function boot(){
 const section=document.getElementById("photo-gallery");
 const strip=section&&section.querySelector(".anrsh-history-strip");
 const grid=strip&&strip.querySelector(".anrsh-history-strip-photos");
 if(!section||!strip||!grid||grid.dataset.memoryMerged==="1")return;
 grid.dataset.memoryMerged="1";
 const title=strip.querySelector(".anrsh-history-strip-title");
 if(title)title.innerHTML='🇩🇿 ألبوم الجزائر <small>أرض التاريخ والجمال</small>';
 photos.forEach(([src,ar,fr,en])=>{
  const b=document.createElement("button");b.type="button";b.className="anrsh-memory-merged-photo";
  b.setAttribute("aria-label",ar);
  const img=document.createElement("img");img.src=src;img.alt=ar;img.loading="lazy";img.decoding="async";
  const cap=document.createElement("span");cap.dataset.ar=ar;cap.dataset.fr=fr;cap.dataset.en=en;cap.textContent=ar;
  b.append(img,cap);b.addEventListener("click",()=>openPhoto(src,ar));grid.append(b);
 });
 const style=document.createElement("style");style.textContent=
 "#photo-gallery .anrsh-history-strip-photos{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px}"+
 "#photo-gallery .anrsh-history-strip-photos button{display:block;min-width:0;width:100%;padding:0;border:1px solid #d8c99e;border-radius:10px;overflow:hidden;background:#fff;cursor:pointer;text-align:center}"+
 "#photo-gallery .anrsh-history-strip-photos button img{display:block;width:100%;height:112px;object-fit:cover}"+
 "#photo-gallery .anrsh-history-strip-photos button span{display:block;padding:7px;font-weight:700;font-size:12px;color:#17324d}";
 document.head.append(style);
 function sync(){const lang=(document.documentElement.lang||"ar").slice(0,2);grid.querySelectorAll("span[data-ar]").forEach(x=>x.textContent=x.dataset[lang]||x.dataset.ar);}
 new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});sync();
}
function openPhoto(src,alt){
 let old=document.getElementById("anrshMergedPhotoViewer");if(old)old.remove();
 const overlay=document.createElement("div");overlay.id="anrshMergedPhotoViewer";
 overlay.style.cssText="position:fixed;inset:0;z-index:10050;background:#061812ed;display:grid;place-items:center;padding:16px";
 const panel=document.createElement("div");panel.style.cssText="width:min(900px,100%);max-height:92vh;display:flex;flex-direction:column;gap:10px;align-items:center";
 const close=document.createElement("button");close.type="button";close.textContent="إغلاق ✕";close.style.cssText="align-self:flex-end;padding:10px 16px;border:0;border-radius:8px;background:#f28c28;color:#17324d;font-weight:bold";close.onclick=()=>overlay.remove();
 const img=document.createElement("img");img.src=src;img.alt=alt;img.style.cssText="max-width:100%;max-height:78vh;object-fit:contain;border-radius:10px";
 const cap=document.createElement("strong");cap.textContent=alt;cap.style.color="#fff";
 panel.append(close,img,cap);overlay.append(panel);overlay.addEventListener("click",e=>{if(e.target===overlay)overlay.remove()});document.body.append(overlay);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();