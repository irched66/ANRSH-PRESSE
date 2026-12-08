(()=>{"use strict";
const VIDEO="./assets/847537731_1796730807372817.mp4";
function boot(){
 if(document.getElementById("anrsh-intro-overlay"))return;
 const overlay=document.createElement("div");overlay.id="anrsh-intro-overlay";
 Object.assign(overlay.style,{position:"fixed",inset:"0",zIndex:"2147483000",background:"#061a16",display:"grid",placeItems:"center",padding:"12px",cursor:"pointer"});
 const video=document.createElement("video");video.src=VIDEO;video.autoplay=true;video.muted=false;video.defaultMuted=false;video.playsInline=true;video.controls=false;video.preload="auto";
 Object.assign(video.style,{display:"block",width:"100%",height:"100%",maxWidth:"1100px",objectFit:"contain",background:"#061a16"});
 video.setAttribute("playsinline","");video.setAttribute("webkit-playsinline","");
 const hint=document.createElement("div");hint.textContent="مرحباً بكم في ANRSH MAGAZINE — اضغط لبدء المشاهدة بالصوت";Object.assign(hint.style,{position:"absolute",bottom:"max(22px,env(safe-area-inset-bottom))",left:"12px",right:"12px",textAlign:"center",color:"#fff",font:"bold 15px Tahoma,Arial,sans-serif",background:"#102d25dd",border:"1px solid #d8a43a",borderRadius:"12px",padding:"12px",pointerEvents:"none"});
 let closed=false;
 const finish=()=>{if(closed)return;closed=true;overlay.remove();};
 const startWithSound=()=>{video.muted=false;video.volume=1;video.play().then(()=>{hint.remove()}).catch(()=>{video.muted=true;video.play().catch(()=>{});hint.textContent="اضغط في أي مكان لبدء الفيديو بالصوت";});};
 overlay.addEventListener("click",()=>{if(video.muted||video.paused){video.muted=false;video.volume=1;video.play().then(()=>hint.remove()).catch(()=>{hint.textContent="يتطلب المتصفح تفاعلاً لتشغيل الصوت";});}});
 video.addEventListener("ended",finish);
 video.addEventListener("error",()=>{hint.textContent="تعذر تحميل الفيديو. يرجى تحديث الصفحة.";});
 overlay.append(video,hint);document.body.appendChild(overlay);
 startWithSound();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();