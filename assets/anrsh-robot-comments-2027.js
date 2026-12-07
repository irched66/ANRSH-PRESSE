/* ANRSH PRESSE — draggable robot launcher + compact comments */
(()=>{"use strict";
if(window.__ANRSH_ROBOT_COMMENTS_2027__)return;window.__ANRSH_ROBOT_COMMENTS_2027__=true;
const style=document.createElement("style");
style.id="anrsh-robot-comments-2027-style";
style.textContent=`
#anrsh-companion{display:none!important}
#anrsh-robot-dock{position:fixed;z-index:2147482000;right:14px;bottom:18px;display:flex;flex-direction:column;align-items:center;gap:3px;touch-action:none;user-select:none}
#anrsh-robot-dock .robot-hint{font:800 12px Tahoma,Arial,sans-serif;color:#17324d;background:#fff;border:1px solid #f28c28;border-radius:20px;padding:3px 10px;box-shadow:0 3px 10px #0002;white-space:nowrap}
#anrsh-robot-dock .robot-launch{width:68px;height:68px;border:2px solid #fff;border-radius:50%;background:linear-gradient(145deg,#17324d,#245575);box-shadow:0 7px 24px #07182766;display:grid;place-items:center;color:#fff;cursor:grab;padding:0}
#anrsh-robot-dock .robot-launch:active{cursor:grabbing}
#anrsh-robot-dock .robot-face{font-size:37px;line-height:1;filter:drop-shadow(0 2px 2px #0005)}
#anrsh-robot-dock .robot-launch:focus-visible{outline:3px solid #f28c28;outline-offset:3px}
#publicComments.reader-comments-bottom{margin:10px auto!important;padding:8px 5%!important;border:0!important;background:transparent!important;box-shadow:none!important}
#publicComments .reader-comments-fold{border:1px solid #d8b36a;border-radius:12px;background:#fff;overflow:hidden}
#publicComments .reader-comments-fold>summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:8px 12px;cursor:pointer;color:#17324d;font-weight:800}
#publicComments .reader-comments-fold>summary::-webkit-details-marker{display:none}
#publicComments .reader-comments-fold>summary:after{content:"＋";font-size:19px;color:#b87822;font-weight:900}
#publicComments .reader-comments-fold[open]>summary:after{content:"−"}
#publicComments .reader-comments-fold>summary small{font-size:11px;font-weight:500;color:#687987}
#publicComments .reader-comments-content{padding:10px 12px;border-top:1px solid #eee3ce}
#publicComments .reader-comments-content p.hint{font-size:12px;margin:4px 0 8px}
#publicComments #commentForm{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#publicComments #commentForm input,#publicComments #commentForm textarea{margin:0!important;min-width:0}
#publicComments #commentForm textarea{grid-column:1/-1}
#publicComments #commentForm button{justify-self:start}
#publicComments #commentStatus{grid-column:1/-1;margin:0}
@media(max-width:520px){#anrsh-robot-dock{right:10px;bottom:12px}#anrsh-robot-dock .robot-launch{width:62px;height:62px}#anrsh-robot-dock .robot-face{font-size:33px}#publicComments #commentForm{grid-template-columns:1fr}}
body.night #publicComments .reader-comments-fold{background:#1b2b24;color:#e7eee8;border-color:#8e7547}
body.night #publicComments .reader-comments-fold>summary{color:#f2d99a}
`;
document.head.appendChild(style);
function setup(){
 const old=document.getElementById("anrsh-companion");if(old)old.style.display="none";
 if(!document.getElementById("anrsh-robot-dock")){
  const dock=document.createElement("div");dock.id="anrsh-robot-dock";dock.dir="rtl";
  dock.innerHTML='<span class="robot-hint">اسألني</span><button class="robot-launch" type="button" aria-label="افتح المساعد الذكي" title="اسألني — اسحب الروبوت لتحريكه"><span class="robot-face" aria-hidden="true">🤖</span></button>';
  document.body.appendChild(dock);
  const btn=dock.querySelector("button");
  btn.addEventListener("click",()=>{if(dock.dataset.dragged==="1"){dock.dataset.dragged="0";return;}const assistant=document.getElementById("anrsh-companion");if(assistant){assistant.classList.add("open");const launch=assistant.querySelector(".ac-launch");if(launch)launch.setAttribute("aria-expanded","true");const input=assistant.querySelector("input");if(input)setTimeout(()=>input.focus(),80);}});
  let sx=0,sy=0,ox=0,oy=0,moved=false,drag=false;
  const start=e=>{drag=true;moved=false;dock.dataset.dragged="0";const p=e.touches?e.touches[0]:e;sx=p.clientX;sy=p.clientY;const r=dock.getBoundingClientRect();ox=r.left;oy=r.top;};
  const move=e=>{if(!drag)return;const p=e.touches?e.touches[0]:e;const dx=p.clientX-sx,dy=p.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>5)moved=true;if(!moved)return;if(e.cancelable)e.preventDefault();const x=Math.max(4,Math.min(innerWidth-dock.offsetWidth-4,ox+dx)),y=Math.max(4,Math.min(innerHeight-dock.offsetHeight-4,oy+dy));dock.style.left=x+"px";dock.style.top=y+"px";dock.style.right="auto";dock.style.bottom="auto";};
  const end=()=>{if(!drag)return;drag=false;if(moved)dock.dataset.dragged="1";};
  btn.addEventListener("pointerdown",start);window.addEventListener("pointermove",move,{passive:false});window.addEventListener("pointerup",end);window.addEventListener("pointercancel",end);
 }
 const comments=document.getElementById("publicComments");
 if(comments){const fold=comments.querySelector("details.reader-comments-fold");if(fold){fold.removeAttribute("open");const summary=fold.querySelector("summary");if(summary){summary.setAttribute("aria-label","فتح أو إغلاق تعليقات القراء");}}}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setup,{once:true});else setup();
new MutationObserver(setup).observe(document.documentElement,{childList:true,subtree:true});
})();