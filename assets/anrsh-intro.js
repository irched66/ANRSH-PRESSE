(()=>{"use strict";
const VIDEO="./assets/847537731_1796730807372817.mp4";
function boot(){
 if(sessionStorage.getItem("anrsh_intro_seen")==="1")return;
 const overlay=document.createElement("div");overlay.id="anrsh-intro-overlay";
 const video=document.createElement("video");video.src=VIDEO;video.autoplay=true;video.muted=true;video.playsInline=true;video.preload="auto";
 const skip=document.createElement("button");skip.className="intro-skip";skip.textContent="تجاوز المقدمة";
 const sound=document.createElement("button");sound.className="intro-sound";sound.textContent="🔇 تفعيل الصوت";
 const finish=()=>{sessionStorage.setItem("anrsh_intro_seen","1");overlay.remove();};
 skip.addEventListener("click",finish);video.addEventListener("ended",finish);video.addEventListener("error",finish);
 sound.addEventListener("click",()=>{video.muted=!video.muted;sound.textContent=video.muted?"🔇 تفعيل الصوت":"🔊 كتم الصوت";if(!video.muted)video.play().catch(()=>{});});
 overlay.append(video,skip,sound);document.body.appendChild(overlay);video.play().catch(()=>{});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();