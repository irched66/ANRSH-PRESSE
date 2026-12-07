/* ANRSH PRESSE — use the existing draggable robot as the single AI entry point */
(()=>{"use strict";
if(window.__ANRSH_ROBOT_COMMENTS_2027__)return;window.__ANRSH_ROBOT_COMMENTS_2027__=true;
const css=document.createElement("style");css.id="anrsh-robot-comments-2027-style";
css.textContent=`
/* Keep one robot only; hide the separate assistant launcher */
#anrsh-companion .ac-launch{display:none!important}
#anrsh-companion{z-index:99990!important}
#anrshAssistantDraggable{display:flex!important;bottom:18px!important;right:12px!important;z-index:2147483000!important;animation:anrsh-robot-float 2.8s ease-in-out infinite;box-shadow:0 6px 22px #10283c35!important}
#anrshAssistantDraggable img{width:84px!important;height:84px!important}
#anrshAssistantDraggable .anrsh-ask-bubble{font-size:17px!important;padding:8px 14px!important}
@keyframes anrsh-robot-float{0%,100%{margin-bottom:0}50%{margin-bottom:7px}}
@media(prefers-reduced-motion:reduce){#anrshAssistantDraggable{animation:none}}
#publicComments.reader-comments-bottom{margin:8px auto!important;padding:6px 5%!important;background:transparent!important;border:0!important;box-shadow:none!important}
#publicComments .reader-comments-fold{max-width:1100px;margin:0 auto;border:1px solid #d5b66f;border-radius:12px;background:#fff;box-shadow:0 3px 12px #193d2c10;overflow:hidden}
#publicComments .reader-comments-fold>summary{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:42px;padding:7px 12px;cursor:pointer;list-style:none;color:#17324d;font-weight:800}
#publicComments .reader-comments-fold>summary::-webkit-details-marker{display:none}
#publicComments .reader-comments-fold>summary:after{content:"＋";font-size:20px;color:#b9822c}
#publicComments .reader-comments-fold[open]>summary:after{content:"−"}
#publicComments .reader-comments-fold>summary small{font-size:11px;font-weight:500;color:#647383}
#publicComments .reader-comments-content{padding:8px 12px 12px;border-top:1px solid #eee3ce}
#publicComments .reader-comments-content .hint{font-size:12px;margin:4px 0 8px}
#publicComments #commentForm{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#publicComments #commentForm input,#publicComments #commentForm textarea{margin:0!important;min-width:0}
#publicComments #commentForm textarea{grid-column:1/-1}
#publicComments #commentForm button{justify-self:start}
#publicComments #commentStatus{grid-column:1/-1;margin:0}
@media(max-width:520px){#publicComments #commentForm{grid-template-columns:1fr}}
body.night #publicComments .reader-comments-fold{background:#1b2b24;border-color:#d5b66f}
body.night #publicComments .reader-comments-fold>summary{color:#ffbd72}
`;document.head.appendChild(css);
function wire(){
 const robot=document.getElementById("anrshAssistantDraggable");
 const companion=document.getElementById("anrsh-companion");
 if(robot&&companion&&!robot.dataset.aiBridge){
  robot.dataset.aiBridge="1";
  robot.setAttribute("aria-label","اسحب الروبوت لتحريكه أو اضغط لفتح اسألني");
  const bubble=robot.querySelector(".anrsh-ask-bubble");if(bubble)bubble.textContent="🤖 اسألني";
  robot.addEventListener("click",e=>{
   if(robot.dataset.dragJustEnded==="1"){robot.dataset.dragJustEnded="0";return;}
   e.preventDefault();e.stopImmediatePropagation();
   companion.classList.toggle("open");
   const panel=companion.querySelector(".ac-panel");if(panel)panel.setAttribute("aria-hidden",String(!companion.classList.contains("open")));
   const input=companion.querySelector("input");if(companion.classList.contains("open")&&input)setTimeout(()=>input.focus(),80);
  },true);
  robot.addEventListener("pointerup",()=>{if(robot.classList.contains("dragging"))robot.dataset.dragJustEnded="1";setTimeout(()=>{robot.dataset.dragJustEnded="0"},400);},true);
 }
 const fold=document.querySelector("#publicComments .reader-comments-fold");
 if(fold){fold.removeAttribute("open");fold.querySelector("summary")?.setAttribute("aria-label","فتح أو إغلاق تعليقات القراء");}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",wire,{once:true});else wire();
new MutationObserver(wire).observe(document.documentElement,{childList:true,subtree:true});
})();