(()=>{"use strict";const photos=[
["./assets/FB_IMG_1796731508918.jpg","صور من الجزائر","Photos d’Algérie","Photos of Algeria"],
["./assets/Gemini_Generated_Image_u5wea4u5wea4u5we.jpeg","مشاهد جزائرية","Vues d’Algérie","Algerian views"],
["./assets/images%20(18).jpeg","ذاكرة المدن","Mémoire des villes","City memories"],
["./assets/president-portrait.svg","رئيس المكتب الوطني","Président national","National President"],
["./assets/editor-allaoua.webp","رئيس تحرير المجلة","Rédacteur en chef","Editor-in-Chief"],
["./assets/issue-01-cover.svg","غلاف العدد الأول","Couverture du premier numéro","First issue cover"]];
function boot(){if(document.getElementById("anrsh-city-gallery"))return;const mast=document.querySelector(".mast");if(!mast)return;
const section=document.createElement("section");section.id="anrsh-city-gallery";section.setAttribute("aria-label","معرض صور ANRSH MAGAZINE");
section.innerHTML='<div class="anrsh-city-heading"><strong>🇩🇿 الجزائر… صور وذاكرة ANRSH</strong><span>ست صور مختارة من المجلة</span></div><div class="anrsh-city-grid"></div>';
const grid=section.querySelector(".anrsh-city-grid");photos.forEach(([src,ar,fr,en])=>{const f=document.createElement("figure"),img=document.createElement("img"),cap=document.createElement("figcaption");img.src=src;img.alt=ar;img.loading="lazy";img.decoding="async";cap.dataset.ar=ar;cap.dataset.fr=fr;cap.dataset.en=en;cap.textContent=ar;f.append(img,cap);grid.append(f);});const top=document.querySelector(".top");
if(top)top.insertAdjacentElement("beforebegin",section);
else mast.insertAdjacentElement("beforebegin",section);
const h=section.querySelector(".anrsh-city-heading");const sync=()=>{const l=(document.documentElement.lang||"ar").slice(0,2);h.querySelector("strong").textContent=l==="fr"?"🇩🇿 Algérie… images et mémoire ANRSH":l==="en"?"🇩🇿 Algeria… ANRSH images & memories":"🇩🇿 الجزائر… صور وذاكرة ANRSH";h.querySelector("span").textContent=l==="fr"?"Six images sélectionnées du magazine":l==="en"?"Six selected magazine images":"ست صور مختارة من المجلة";grid.querySelectorAll("figcaption").forEach(x=>x.textContent=x.dataset[l]||x.dataset.ar);};new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});sync();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();})();