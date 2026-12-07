(()=>{"use strict";if(window.__ANRSH_ROBOT_COMMENTS_2027__)return;window.__ANRSH_ROBOT_COMMENTS_2027__=true;
const css=document.createElement("style");css.textContent=`
#anrshAssistantOpen{display:none!important}
#anrsh-robot-float{position:fixed!important;right:12px!important;bottom:14px!important;left:auto!important;top:auto!important;z-index:2147483646!important;display:flex!important;flex-direction:column!important;align-items:center!important;gap:2px!important;width:96px!important;padding:5px!important;margin:0!important;border:1px solid #d5b66f!important;border-radius:18px!important;background:linear-gradient(145deg,#fff,#f3ead4)!important;box-shadow:0 7px 24px #07182755!important;cursor:grab!important;touch-action:none!important;user-select:none!important}
#anrsh-robot-float img{display:block!important;width:80px!important;height:80px!important;object-fit:contain!important;pointer-events:none!important}
#anrsh-robot-float span{display:block!important;color:#17324d!important;font:900 13px Tahoma,Arial,sans-serif!important;pointer-events:none!important}
#anrsh-robot-float:active{cursor:grabbing!important}#anrsh-robot-float{animation:anrsh-robot-bob 2.6s ease-in-out infinite}
@keyframes anrsh-robot-bob{0%,100%{margin-bottom:0}50%{margin-bottom:7px}}@media(prefers-reduced-motion:reduce){#anrsh-robot-float{animation:none}}
#anrshAssistantPanel.open{display:block!important;visibility:visible!important;opacity:1!important}
#publicComments.reader-comments-bottom{margin:8px auto!important;padding:6px 5%!important;background:transparent!important;border:0!important;box-shadow:none!important}
#publicComments .reader-comments-fold{max-width:1100px;margin:0 auto;border:1px solid #d5b66f;border-radius:12px;background:#fff;box-shadow:0 3px 12px #193d2c10;overflow:hidden}
#publicComments .reader-comments-fold>summary{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:42px;padding:7px 12px;cursor:pointer;list-style:none;color:#17324d;font-weight:800}
#publicComments .reader-comments-fold>summary::-webkit-details-marker{display:none}#publicComments .reader-comments-fold>summary:after{content:"＋";font-size:20px;color:#b9822c}#publicComments .reader-comments-fold[open]>summary:after{content:"−"}
#publicComments .reader-comments-fold>summary small{font-size:11px;font-weight:500;color:#647383}#publicComments .reader-comments-content{padding:8px 12px 12px;border-top:1px solid #eee3ce}
#publicComments .reader-comments-content .hint{font-size:12px;margin:4px 0 8px}#publicComments #commentForm{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#publicComments #commentForm input,#publicComments #commentForm textarea{margin:0!important;min-width:0}#publicComments #commentForm textarea{grid-column:1/-1}#publicComments #commentForm button{justify-self:start}#publicComments #commentStatus{grid-column:1/-1;margin:0}
@media(max-width:520px){#publicComments #commentForm{grid-template-columns:1fr}}body.night #publicComments .reader-comments-fold{background:#1b2b24;border-color:#d5b66f}body.night #publicComments .reader-comments-fold>summary{color:#ffbd72}
`;document.head.appendChild(css);
function init(){const source=document.getElementById("anrshAssistantOpen"),panel=document.getElementById("anrshAssistantPanel");if(source&&panel&&!document.getElementById("anrsh-robot-float")){source.style.setProperty("display","none","important");const robot=document.createElement("button");robot.type="button";robot.id="anrsh-robot-float";robot.setAttribute("aria-label","اسحب الروبوت لتحريكه أو اضغط لفتح المساعد");const img=source.querySelector("img");if(img){const clone=img.cloneNode(true);clone.alt="روبوت ANRSH";robot.appendChild(clone)}else{const emoji=document.createElement("span");emoji.textContent="🤖";emoji.style.fontSize="48px";robot.appendChild(emoji)}const label=document.createElement("span");label.textContent="اسألني";robot.appendChild(label);document.body.appendChild(robot);robot.style.setProperty("touch-action","none","important");robot.style.setProperty("pointer-events","auto","important");try{const p=JSON.parse(localStorage.getItem("anrsh_robot_comment_position")||"null");if(p&&Number.isFinite(p.left)&&Number.isFinite(p.top)){robot.style.left=p.left+"px";robot.style.top=p.top+"px";robot.style.right="auto";robot.style.bottom="auto"}}catch(_){}let down=false,moved=false,sx=0,sy=0,left=0,top=0;robot.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;down=true;robot.style.animation="none";moved=false;sx=e.clientX;sy=e.clientY;const b=robot.getBoundingClientRect();left=b.left;top=b.top;robot.setPointerCapture(e.pointerId);e.preventDefault()});window.addEventListener("pointermove",e=>{if(!down)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>6)moved=true;if(!moved)return;const x=Math.max(3,Math.min(innerWidth-robot.offsetWidth-3,left+dx)),y=Math.max(3,Math.min(innerHeight-robot.offsetHeight-3,top+dy));robot.style.left=x+"px";robot.style.top=y+"px";robot.style.right="auto";robot.style.bottom="auto";e.preventDefault()});window.addEventListener("pointerup",()=>{if(!down)return;down=false;robot.style.animation="anrsh-robot-bob 2.6s ease-in-out infinite";if(moved){try{const r=robot.getBoundingClientRect();localStorage.setItem("anrsh_robot_comment_position",JSON.stringify({left:r.left,top:r.top}))}catch(_){}robot.dataset.moved="1";setTimeout(()=>delete robot.dataset.moved,400)}});robot.addEventListener("pointercancel",()=>{down=false;robot.style.animation="anrsh-robot-bob 2.6s ease-in-out infinite"});robot.addEventListener("click",()=>{if(robot.dataset.moved==="1")return;panel.classList.toggle("open");const input=panel.querySelector("input");if(panel.classList.contains("open")&&input)setTimeout(()=>input.focus(),80)})}const fold=document.querySelector("#publicComments .reader-comments-fold");if(fold)fold.removeAttribute("open")}

function setupRotatingDua(){const text=document.getElementById("dailyDuaText"),source=document.getElementById("dailyDuaSource"),copy=document.getElementById("dailyDuaCopy");if(!text||!source)return;
const prayers=[
{ar:"رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",src:"سورة البقرة: 201"},
{ar:"رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي",src:"سورة طه: 25–26"},
{ar:"رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً",src:"سورة آل عمران: 8"},
{ar:"اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ",src:"سنن أبي داود"},
{ar:"رَبِّ زِدْنِي عِلْمًا",src:"سورة طه: 114"},
{ar:"اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ",src:"سنن أبي داود والنسائي"},
{ar:"رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالْإِيمَانِ",src:"سورة الحشر: 10"},
{ar:"اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى",src:"صحيح مسلم"},
{ar:"رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ",src:"سورة النمل: 19"},
{ar:"اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",src:"الصلاة على النبي ﷺ"}
];
let current=0;const render=()=>{const item=prayers[current];text.textContent=item.ar;text.lang="ar";text.dir="rtl";source.textContent=item.src;};
render();setInterval(()=>{current=(current+1)%prayers.length;render();if(copy)copy.textContent="نسخ الدعاء";},600000);
if(copy){copy.addEventListener("click",async e=>{e.stopImmediatePropagation();try{await navigator.clipboard.writeText(prayers[current].ar);copy.textContent="✓ تم النسخ";}catch(_){copy.textContent="حدد الدعاء لنسخه";}},true);}
}

if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
let tries=0;const retry=setInterval(()=>{init();if(document.getElementById("anrsh-robot-float")||++tries>40)clearInterval(retry)},250);
setupRotatingDua();
})();