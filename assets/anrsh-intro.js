(()=>{"use strict";
const VIDEO="./assets/847537731_1796730807372817.mp4";
function boot(){
 if(document.getElementById("anrsh-intro-overlay"))return;
 const overlay=document.createElement("div");overlay.id="anrsh-intro-overlay";
 Object.assign(overlay.style,{position:"fixed",inset:"0",zIndex:"2147483000",background:"#061a16",display:"grid",placeItems:"center",padding:"12px"});
 const video=document.createElement("video");video.src=VIDEO;video.autoplay=true;video.muted=true;video.defaultMuted=true;video.playsInline=true;video.controls=false;video.preload="auto";
 Object.assign(video.style,{display:"block",width:"100%",height:"100%",maxWidth:"1100px",objectFit:"contain",background:"#061a16"});
 video.setAttribute("playsinline","");video.setAttribute("webkit-playsinline","");
 const toolbar=document.createElement("div");Object.assign(toolbar.style,{position:"absolute",left:"12px",right:"12px",bottom:"max(18px,env(safe-area-inset-bottom))",display:"flex",justifyContent:"center",gap:"12px",flexWrap:"wrap",zIndex:"2"});
 const makeButton=(label)=>{const b=document.createElement("button");b.type="button";b.textContent=label;Object.assign(b.style,{border:"1px solid #f2a34a",borderRadius:"12px",padding:"12px 20px",background:"#17324d",color:"#fff",font:"bold 15px Tahoma,Arial,sans-serif",cursor:"pointer",boxShadow:"0 3px 12px #0007"});return b;};
 const sound=makeButton("🔊 تشغيل الصوت"),skip=makeButton("تخطي الفيديو ⏭");
 let closed=false;
 const finish=()=>{if(closed)return;closed=true;video.pause();overlay.remove();};
 sound.addEventListener("click",()=>{if(video.muted){video.muted=false;video.defaultMuted=false;video.volume=1;sound.textContent="🔇 كتم الصوت";video.play().catch(()=>{});}else{video.muted=true;sound.textContent="🔊 تشغيل الصوت";}});
 skip.addEventListener("click",finish);
 video.addEventListener("ended",finish);
 video.addEventListener("error",()=>{const msg=document.createElement("span");msg.textContent="تعذر تحميل الفيديو";msg.style.cssText="color:#fff;background:#8b1e2d;padding:10px;border-radius:8px";toolbar.prepend(msg);});
 toolbar.append(sound,skip);overlay.append(video,toolbar);document.body.appendChild(overlay);
 const play=video.play();if(play&&typeof play.catch==="function")play.catch(()=>{sound.textContent="▶️ تشغيل الفيديو والصوت";sound.onclick=()=>{video.muted=false;video.volume=1;video.play().catch(()=>{});sound.textContent="🔇 كتم الصوت";};});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();