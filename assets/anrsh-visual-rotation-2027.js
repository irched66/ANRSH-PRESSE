(()=>{"use strict";
if(window.__ANRSH_VISUAL_ROTATION_2027__)return;
window.__ANRSH_VISUAL_ROTATION_2027__=true;
const backgrounds=[
 "./assets/Gemini_Generated_Image_u5wea4u5wea4u5we.jpeg",
 "https://commons.wikimedia.org/wiki/Special:Redirect/file/El_Borma%2C_Algeria_-_panoramio_%283%29.jpg",
 "https://commons.wikimedia.org/wiki/Special:Redirect/file/Constantine_bridge.jpg"
];
let current=-1;
function applyNext(){
 const next=(current+1)%backgrounds.length;
 const url=backgrounds[next];
 const img=new Image();
 img.onload=()=>{
   current=next;
   document.body.style.backgroundImage='linear-gradient(rgba(244,242,235,.66),rgba(244,242,235,.66)),url("'+url.replace(/"/g,'%22')+'")';
   document.body.style.backgroundSize="cover";
   document.body.style.backgroundPosition="center";
   document.body.style.backgroundAttachment="fixed";
   document.body.dataset.anrshBackground=String(current+1);
 };
 img.onerror=()=>{current=next;};
 img.src=url;
}
function start(){applyNext();window.setInterval(applyNext,600000);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();