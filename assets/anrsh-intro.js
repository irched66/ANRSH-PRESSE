(()=>{"use strict";
const VIDEO="./932021949_1798655567742875.mp4";
function boot(){
  if(document.getElementById("anrsh-intro-overlay"))return;
  const root=document.documentElement,body=document.body;
  if(!root||!body)return;
  const saved={htmlOverflow:root.style.overflow,bodyOverflow:body.style.overflow,htmlWidth:root.style.width,bodyWidth:body.style.width,htmlHeight:root.style.height,bodyHeight:body.style.height};
  [root,body].forEach(el=>{
    el.style.setProperty("width","100%","important");
    el.style.setProperty("max-width","100%","important");
    el.style.setProperty("margin","0","important");
    el.style.setProperty("overflow","hidden","important");
  });
  root.style.setProperty("height","100%","important");
  body.style.setProperty("height","100%","important");

  const overlay=document.createElement("div");
  overlay.id="anrsh-intro-overlay";
  overlay.setAttribute("role","dialog");
  overlay.setAttribute("aria-label","ANRSH MAGAZINE — الفيديو الافتتاحي");
  Object.assign(overlay.style,{
    position:"fixed",inset:"0",top:"0",right:"0",bottom:"0",left:"0",
    width:"100%",height:"100%",minWidth:"100%",minHeight:"100%",
    maxWidth:"none",maxHeight:"none",margin:"0",padding:"0",border:"0",
    display:"block",overflow:"hidden",boxSizing:"border-box",
    background:"#061a16",zIndex:"2147483647",transform:"none",
    contain:"initial",isolation:"isolate"
  });
  const video=document.createElement("video");
  video.src=VIDEO;video.autoplay=true;video.muted=true;video.defaultMuted=true;
  video.playsInline=true;video.controls=true;video.preload="auto";
  video.setAttribute("playsinline","");video.setAttribute("webkit-playsinline","");
  video.setAttribute("controlsList","nodownload");
  Object.assign(video.style,{
    position:"absolute",inset:"0",width:"100%",height:"100%",
    minWidth:"100%",minHeight:"100%",maxWidth:"none",maxHeight:"none",
    display:"block",margin:"0",padding:"0",border:"0",borderRadius:"0",
    background:"#061a16",objectFit:"contain",objectPosition:"center center"
  });
  const makeButton=(label,extra={})=>{
    const b=document.createElement("button");b.type="button";b.textContent=label;
    Object.assign(b.style,{
      position:"absolute",zIndex:"5",right:"max(14px, env(safe-area-inset-right))",
      top:"max(14px, env(safe-area-inset-top))",minHeight:"42px",padding:"9px 14px",
      border:"1px solid #f2b45f",borderRadius:"12px",background:"#102b43",
      color:"#fff",font:"700 14px Tahoma,Arial,sans-serif",cursor:"pointer",
      pointerEvents:"auto",...extra
    });return b;
  };
  const sound=makeButton("🔊 تشغيل الصوت");
  sound.setAttribute("aria-pressed","false");
  sound.addEventListener("click",()=>{
    video.muted=!video.muted;video.defaultMuted=video.muted;
    sound.textContent=video.muted?"🔊 تشغيل الصوت":"🔇 كتم الصوت";
    sound.setAttribute("aria-pressed",String(!video.muted));
    if(video.paused)video.play().catch(()=>{});
  });
  let finished=false;
  const finish=()=>{
    if(finished)return;finished=true;video.pause();overlay.remove();
    root.style.overflow=saved.htmlOverflow;body.style.overflow=saved.bodyOverflow;
    root.style.width=saved.htmlWidth;body.style.width=saved.bodyWidth;
    root.style.height=saved.htmlHeight;body.style.height=saved.bodyHeight;
  };
  const skip=makeButton("تجاوز المقدمة",{
    top:"auto",bottom:"max(14px, env(safe-area-inset-bottom))",
    background:"#17324d"
  });
  skip.addEventListener("click",finish);
  video.addEventListener("ended",finish);
  video.addEventListener("error",()=>{skip.textContent="تعذر تحميل الفيديو — متابعة إلى المجلة";setTimeout(finish,700);});
  overlay.append(video,sound,skip);
  root.appendChild(overlay);

  const resize=()=>{
    const vv=window.visualViewport;
    const w=Math.max(1,Math.round(vv?.width||root.clientWidth||window.innerWidth));
    const h=Math.max(1,Math.round(vv?.height||window.innerHeight));
    const x=Math.round(vv?.offsetLeft||0),y=Math.round(vv?.offsetTop||0);
    Object.assign(overlay.style,{left:x+"px",top:y+"px",width:w+"px",height:h+"px",right:"auto",bottom:"auto"});
  };
  resize();
  window.addEventListener("resize",resize,{passive:true});
  window.visualViewport?.addEventListener("resize",resize,{passive:true});
  window.visualViewport?.addEventListener("scroll",resize,{passive:true});
  const cleanup=()=>{
    window.removeEventListener("resize",resize);
    window.visualViewport?.removeEventListener("resize",resize);
    window.visualViewport?.removeEventListener("scroll",resize);
  };
  video.addEventListener("ended",cleanup,{once:true});
  skip.addEventListener("click",cleanup,{once:true});
  const play=video.play();
  if(play&&typeof play.catch==="function")play.catch(()=>{
    video.controls=true;sound.textContent="اضغط تشغيل الفيديو";
    sound.onclick=()=>video.play().catch(()=>{});
  });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});
else boot();
})();