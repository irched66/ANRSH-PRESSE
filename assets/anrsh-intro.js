(()=>{"use strict";
const VIDEO="./932021949_1798655567742875.mp4";
function boot(){
  if(document.getElementById("anrsh-intro-overlay"))return;
  const root=document.documentElement;
  const body=document.body;
  if(!root||!body)return;

  const previousOverflow={html:root.style.overflow,body:body.style.overflow};
  root.style.setProperty("overflow","hidden","important");
  body.style.setProperty("overflow","hidden","important");

  const css=document.createElement("style");
  css.id="anrsh-intro-fullscreen-css";
  css.textContent=`
    html,body{overscroll-behavior:none!important}
    #anrsh-intro-overlay{
      position:fixed!important;inset:0!important;
      top:0!important;right:0!important;bottom:0!important;left:0!important;
      width:100vw!important;max-width:none!important;
      height:100vh!important;height:100dvh!important;max-height:none!important;
      margin:0!important;padding:0!important;border:0!important;
      display:grid!important;place-items:center!important;
      overflow:hidden!important;box-sizing:border-box!important;
      background:#061a16!important;z-index:2147483647!important;
      transform:none!important;contain:initial!important;isolation:isolate!important;
    }
    #anrsh-intro-overlay video{
      position:absolute!important;inset:0!important;
      display:block!important;width:100%!important;height:100%!important;
      min-width:100%!important;min-height:100%!important;
      max-width:none!important;max-height:none!important;
      margin:0!important;padding:0!important;border:0!important;
      border-radius:0!important;background:#061a16!important;
      object-fit:contain!important;object-position:center center!important;
    }
    #anrsh-intro-overlay .anrsh-intro-control{
      position:absolute!important;z-index:4!important;
      top:max(14px,env(safe-area-inset-top))!important;
      right:max(14px,env(safe-area-inset-right))!important;
      left:auto!important;bottom:auto!important;
      min-height:42px!important;padding:9px 14px!important;
      border:1px solid #f2b45f!important;border-radius:12px!important;
      background:#102b43!important;color:#fff!important;
      font:700 14px Tahoma,Arial,sans-serif!important;
      cursor:pointer!important;pointer-events:auto!important;
    }
    #anrsh-intro-overlay .anrsh-intro-skip{
      top:auto!important;right:14px!important;
      bottom:max(14px,env(safe-area-inset-bottom))!important;
      background:#17324d!important;
    }`;
  root.appendChild(css);

  const overlay=document.createElement("div");
  overlay.id="anrsh-intro-overlay";
  overlay.setAttribute("role","dialog");
  overlay.setAttribute("aria-label","ANRSH MAGAZINE — الفيديو الافتتاحي");
  const video=document.createElement("video");
  video.src=VIDEO;video.autoplay=true;video.muted=true;video.defaultMuted=true;
  video.playsInline=true;video.controls=true;video.preload="auto";
  video.setAttribute("playsinline","");video.setAttribute("webkit-playsinline","");
  video.setAttribute("controlsList","nodownload");
  const sound=document.createElement("button");
  sound.type="button";sound.className="anrsh-intro-control";
  sound.textContent="🔊 تشغيل الصوت";
  sound.setAttribute("aria-pressed","false");
  sound.addEventListener("click",()=>{
    video.muted=!video.muted;video.defaultMuted=video.muted;
    sound.textContent=video.muted?"🔊 تشغيل الصوت":"🔇 كتم الصوت";
    sound.setAttribute("aria-pressed",String(!video.muted));
    if(video.paused)video.play().catch(()=>{});
  });
  let finished=false;
  const finish=()=>{
    if(finished)return;finished=true;
    video.pause();overlay.remove();css.remove();
    root.style.overflow=previousOverflow.html;
    body.style.overflow=previousOverflow.body;
  };
  const skip=document.createElement("button");
  skip.type="button";skip.className="anrsh-intro-control anrsh-intro-skip";
  skip.textContent="تجاوز المقدمة";
  skip.addEventListener("click",finish);
  video.addEventListener("ended",finish);
  video.addEventListener("error",()=>{
    skip.textContent="تعذر تحميل الفيديو — متابعة إلى المجلة";
    skip.onclick=finish;
  });
  overlay.append(video,sound,skip);
  root.appendChild(overlay);
  const play=video.play();
  if(play&&typeof play.catch==="function")play.catch(()=>{
    video.controls=true;
    sound.textContent="اضغط تشغيل الفيديو";
    sound.onclick=()=>video.play().catch(()=>{});
  });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});
else boot();
})();