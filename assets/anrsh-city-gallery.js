(()=>{"use strict";
const photos=[
 ["./assets/FB_IMG_1796731508918.jpg","من صور الجزائر"],
 ["./assets/Gemini_Generated_Image_u5wea4u5wea4u5we.jpeg","مشاهد من الجزائر"],
 ["./assets/images%20(18).jpeg","من ذاكرة المدن الجزائرية"]
];
function boot(){
 if(document.getElementById("anrsh-city-gallery"))return;
 const mast=document.querySelector(".mast");
 if(!mast)return;
 const section=document.createElement("section");section.id="anrsh-city-gallery";section.setAttribute("aria-label","صور من المدن الجزائرية");
 section.innerHTML='<div class="anrsh-city-heading"><strong>🇩🇿 الجزائر… مدن وذاكرة</strong><span>صور من الألبوم المضاف إلى المجلة</span></div><div class="anrsh-city-grid"></div>';
 const grid=section.querySelector(".anrsh-city-grid");
 photos.forEach(([src,label])=>{const figure=document.createElement("figure");const img=document.createElement("img");img.src=src;img.alt=label;img.loading="lazy";const cap=document.createElement("figcaption");cap.textContent=label;figure.append(img,cap);grid.append(figure);});
 mast.insertAdjacentElement("afterend",section);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();