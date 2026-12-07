(()=>{"use strict";
if(window.__ANRSH_SMART_COMPANION__)return;window.__ANRSH_SMART_COMPANION__=true;
try{
const API="https://anrsh-presse-api.irched2521.workers.dev";
const lang=()=>{const x=(document.documentElement.lang||"ar").slice(0,2).toLowerCase();return ["ar","fr","en"].includes(x)?x:"ar"};
const T={
 ar:{name:"روبوت ANRSH الذكي",hello:"مرحباً! أنا مساعد المجلة. اسألني عن التقاعد والحقوق وخدمات المتقاعدين وأخبار الجمعية.",ph:"اكتب سؤالك هنا…",send:"إرسال",busy:"أبحث عن إجابة موثوقة…",err:"تعذر الاتصال بخدمة الذكاء الاصطناعي. تحقق من اتصال الخادم ثم أعد المحاولة.",empty:"اكتب سؤالاً من فضلك.",you:"أنت",bot:"ANRSH",close:"إغلاق",providers:"يستخدم OpenAI أو Claude أو Gemini حسب الخدمة المتاحة",disclaimer:"مساعد معلوماتي، وليس جهة رسمية. تحقّق من القرارات والوثائق النهائية لدى CNR أو الجهة المختصة.",quick:["ما الوثائق المطلوبة لملف التقاعد؟","كيف أتواصل مع CNR؟","ما خدمات ANRSH للمتقاعدين؟"]},
 fr:{name:"Robot intelligent ANRSH",hello:"Bonjour ! Je suis l’assistant du magazine. Posez vos questions sur la retraite, les droits, les services et l’association.",ph:"Écrivez votre question…",send:"Envoyer",busy:"Recherche d’une réponse fiable…",err:"Connexion au service IA impossible. Vérifiez le serveur et réessayez.",empty:"Veuillez saisir une question.",you:"Vous",bot:"ANRSH",close:"Fermer",providers:"OpenAI, Claude ou Gemini selon le service disponible",disclaimer:"Assistant informatif, non officiel. Confirmez les démarches finales auprès de la CNR ou du service compétent.",quick:["Quels documents pour le dossier de retraite ?","Comment contacter la CNR ?","Quels services ANRSH pour les retraités ?"]},
 en:{name:"ANRSH Smart Robot",hello:"Welcome! I am the magazine assistant. Ask me about retirement, rights, retiree services and association news.",ph:"Type your question…",send:"Send",busy:"Finding a reliable answer…",err:"Could not connect to the AI service. Check the server and try again.",empty:"Please enter a question.",you:"You",bot:"ANRSH",close:"Close",providers:"Uses OpenAI, Claude or Gemini depending on availability",disclaimer:"Informational assistant, not an official authority. Confirm final procedures with CNR or the competent service.",quick:["Which documents are needed for retirement?","How can I contact CNR?","What services does ANRSH offer retirees?"]}
};
const t=()=>T[lang()];
const css=`
#anrsh-smart-robot{display:block!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;position:fixed!important;right:14px;bottom:16px;z-index:2147483647;font-family:Tahoma,Arial,sans-serif;direction:rtl;touch-action:none;user-select:none;-webkit-user-select:none}
#anrsh-smart-robot .as-launch{display:flex!important;visibility:visible!important;opacity:1!important;align-items:center;gap:9px;border:1px solid #e5bd69;border-radius:24px;padding:8px 12px;background:linear-gradient(145deg,#fffdf6,#eaf3f8);box-shadow:0 8px 24px #071b2d44;cursor:grab;color:#17324d;min-height:96px}
#anrsh-smart-robot .as-bot{position:relative;width:76px;height:78px;flex:none;pointer-events:none;animation:as-float 2.4s ease-in-out infinite}
#anrsh-smart-robot .as-bot .as-head{position:absolute;left:13px;top:1px;width:52px;height:43px;border:3px solid #d7a94f;border-radius:17px 17px 14px 14px;background:linear-gradient(145deg,#fff,#dcecf4);box-shadow:inset 0 -5px 0 #d6e4ec}
#anrsh-smart-robot .as-bot .as-head:before{content:"";position:absolute;left:20px;top:-10px;width:8px;height:9px;border-radius:8px 8px 0 0;background:#d7a94f}
#anrsh-smart-robot .as-bot .as-head:after{content:"";position:absolute;left:23px;top:-16px;width:7px;height:7px;border-radius:50%;background:#f28c28;box-shadow:0 0 8px #f28c28}
#anrsh-smart-robot .as-eyes{position:absolute;left:10px;top:13px;width:7px;height:9px;border-radius:50%;background:#17324d;box-shadow:19px 0 #17324d}
#anrsh-smart-robot .as-mouth{position:absolute;left:18px;top:29px;width:13px;height:5px;border-bottom:2px solid #17324d;border-radius:50%}
#anrsh-smart-robot .as-body{position:absolute;left:19px;top:47px;width:40px;height:28px;border:3px solid #d7a94f;border-radius:10px 10px 13px 13px;background:linear-gradient(135deg,#244b68,#17324d)}
#anrsh-smart-robot .as-body:after{content:"A";position:absolute;left:13px;top:2px;color:#f5c66c;font:bold 14px Arial}
#anrsh-smart-robot .as-arm{position:absolute;right:1px;top:45px;width:12px;height:27px;border:3px solid #d7a94f;border-radius:9px;background:#e7f0f4;transform-origin:6px 5px;animation:as-wave 1.25s ease-in-out infinite}
#anrsh-smart-robot .as-label{display:flex;flex-direction:column;gap:4px;pointer-events:none}
#anrsh-smart-robot .as-label b{font-size:14px;white-space:nowrap}
#anrsh-smart-robot .as-label small{font-size:10px;color:#63788a}
#anrsh-smart-robot .as-panel{display:none;position:absolute;right:0;bottom:108px;width:min(380px,calc(100vw - 24px));max-height:min(70vh,620px);background:#fff;color:#1b2d3b;border:2px solid #d7ae5d;border-radius:18px;box-shadow:0 14px 42px #071b2d55;overflow:hidden;direction:rtl;user-select:text}
#anrsh-smart-robot .as-panel.open{display:flex;flex-direction:column}
#anrsh-smart-robot .as-panel > .as-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 14px;background:linear-gradient(120deg,#17324d,#285a78);color:white}
#anrsh-smart-robot .as-panel > .as-head strong{font-size:15px}
#anrsh-smart-robot button{font-family:inherit}
#anrsh-smart-robot .as-close{border:0;background:transparent;color:white;font-size:25px;cursor:pointer;min-width:40px;min-height:40px}
#anrsh-smart-robot .as-provider{padding:5px 12px;background:#f7f1e4;color:#765b27;font-size:10px;text-align:center}
#anrsh-smart-robot .as-log{padding:12px;overflow:auto;min-height:110px;max-height:38vh;font-size:13px;line-height:1.8}
#anrsh-smart-robot .as-msg{white-space:pre-wrap;overflow-wrap:anywhere;padding:10px 12px;border-radius:12px;margin:7px 0}
#anrsh-smart-robot .as-msg.user{background:#e9f1fa;margin-inline-start:24px}
#anrsh-smart-robot .as-msg.bot{background:#f4f2eb;margin-inline-end:14px}
#anrsh-smart-robot .as-msg b{display:block;font-size:11px;color:#526a7b;margin-bottom:3px}
#anrsh-smart-robot .as-quick{display:flex;flex-wrap:wrap;gap:6px;padding:0 10px 9px}
#anrsh-smart-robot .as-quick button{border:1px solid #d8bd81;border-radius:18px;padding:7px 9px;background:#fffaf0;color:#17324d;font-size:11px;cursor:pointer}
#anrsh-smart-robot .as-form{display:flex;gap:7px;padding:10px;border-top:1px solid #e8e1d3;background:#fbfaf6}
#anrsh-smart-robot .as-form input{flex:1;min-width:0;border:1px solid #bac8d2;border-radius:10px;padding:11px;font:14px Tahoma,Arial;direction:auto}
#anrsh-smart-robot .as-send{border:0;border-radius:10px;background:#173f34;color:white;padding:0 15px;font-weight:bold;min-width:64px;cursor:pointer}
#anrsh-smart-robot .as-send:disabled{opacity:.55}
#anrsh-smart-robot .as-note{padding:7px 11px 10px;color:#65717a;font-size:10px;line-height:1.6}
#anrsh-smart-robot .as-launch:focus-visible,#anrsh-smart-robot button:focus-visible,#anrsh-smart-robot input:focus-visible{outline:3px solid #f28c28;outline-offset:2px}
@keyframes as-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes as-wave{0%,100%{transform:rotate(-22deg)}50%{transform:rotate(28deg)}}
@media(max-width:520px){#anrsh-smart-robot{right:8px;bottom:10px}#anrsh-smart-robot .as-launch{min-height:82px;padding:5px 8px}#anrsh-smart-robot .as-bot{transform:scale(.88);margin:-4px}#anrsh-smart-robot .as-panel{bottom:94px;right:-2px;width:calc(100vw - 16px)}#anrsh-smart-robot .as-label b{font-size:12px}}
@media(prefers-reduced-motion:reduce){#anrsh-smart-robot .as-bot,#anrsh-smart-robot .as-arm{animation:none}}
`;
const style=document.createElement("style");style.id="anrsh-smart-robot-style";style.textContent=css;document.head.appendChild(style);
const root=document.createElement("div");root.id="anrsh-smart-robot";root.innerHTML=`
<button type="button" class="as-launch" aria-label="اسأل روبوت ANRSH الذكي">
 <span class="as-bot" aria-hidden="true"><span class="as-head"><i class="as-eyes"></i><i class="as-mouth"></i></span><span class="as-body"></span><span class="as-arm"></span></span>
 <span class="as-label"><b>🤖 اسألني</b><small>اسحبني أو اضغط للسؤال</small></span>
</button>
<section class="as-panel" role="dialog" aria-label="مساعد ANRSH الذكي" aria-modal="false">
 <header class="as-head"><strong>مساعد ANRSH الذكي</strong><button type="button" class="as-close" aria-label="إغلاق">×</button></header>
 <div class="as-provider">OpenAI · Claude · Gemini</div>
 <div class="as-log" aria-live="polite"></div><div class="as-quick"></div>
 <form class="as-form"><input type="text" autocomplete="off" aria-label="سؤالك" placeholder="اكتب سؤالك هنا…"><button class="as-send" type="submit">إرسال</button></form>
 <div class="as-note">معلومات إرشادية وليست قراراً رسمياً. لا ترسل أرقام الهوية أو الوثائق الشخصية. <span class="as-disclaimer"></span></div>
</section>`;
document.body.appendChild(root);
const launch=root.querySelector(".as-launch"),panel=root.querySelector(".as-panel"),log=root.querySelector(".as-log"),input=root.querySelector("input"),form=root.querySelector("form"),send=root.querySelector(".as-send"),quick=root.querySelector(".as-quick");
let history=[],busy=false;
function renderLanguage(){const x=t();root.dir=lang()==="ar"?"rtl":"ltr";root.querySelector(".as-label b").textContent="🤖 "+x.name;root.querySelector(".as-label small").textContent=lang()==="ar"?"اسحبني أو اضغط للسؤال":lang()==="fr"?"Glissez-moi ou touchez pour parler":"Drag me or tap to ask";root.querySelector(".as-head strong").textContent=x.name;root.querySelector(".as-close").setAttribute("aria-label",x.close);root.querySelector(".as-provider").textContent=x.providers;input.placeholder=x.ph;send.textContent=x.send;root.querySelector(".as-note").firstChild.textContent=x.disclaimer+" ";quick.replaceChildren();x.quick.forEach(q=>{const b=document.createElement("button");b.type="button";b.textContent=q;b.addEventListener("click",()=>ask(q));quick.appendChild(b)});if(!log.children.length)addMessage("bot",x.hello)}
function addMessage(role,value){const d=document.createElement("div");d.className="as-msg "+(role==="user"?"user":"bot");const b=document.createElement("b");b.textContent=role==="user"?t().you:t().bot;const s=document.createElement("span");s.textContent=value;d.append(b,s);log.appendChild(d);log.scrollTop=log.scrollHeight;return s}
async function ask(value){const q=String(value||"").trim();if(q.length<2){input.focus();return}if(busy)return;input.value="";addMessage("user",q);const pending=addMessage("bot",t().busy);busy=true;send.disabled=true;
try{const response=await fetch(API+"/api/ai/ask",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({question:q,language:lang(),history:history.slice(-8)})});const data=await response.json().catch(()=>({}));if(!response.ok||!data.answer){pending.textContent=data.error||t().err;return}pending.textContent=data.answer;history.push({role:"user",content:q},{role:"assistant",content:data.answer});if(history.length>12)history.splice(0,history.length-12);if(Array.isArray(data.sources)&&data.sources.length){const src=document.createElement("small");src.style.cssText="display:block;margin-top:7px;color:#526a7b";src.textContent=(lang()==="ar"?"مصادر: ":lang()==="fr"?"Sources : ":"Sources: ")+data.sources.join(" • ");pending.parentElement.appendChild(src)}}catch(e){pending.textContent=t().err}finally{busy=false;send.disabled=false;send.textContent=t().send}}
form.addEventListener("submit",e=>{e.preventDefault();ask(input.value)});root.querySelector(".as-close").addEventListener("click",()=>panel.classList.remove("open"));launch.addEventListener("click",()=>{if(dragged){dragged=false;return}panel.classList.toggle("open");if(panel.classList.contains("open"))input.focus()});
let pointer=null,origin=null,dragged=false;
launch.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;pointer=e.pointerId;origin={x:e.clientX,y:e.clientY,left:root.getBoundingClientRect().left,top:root.getBoundingClientRect().top};dragged=false;launch.setPointerCapture?.(e.pointerId)});
launch.addEventListener("pointermove",e=>{if(pointer!==e.pointerId||!origin)return;const dx=e.clientX-origin.x,dy=e.clientY-origin.y;if(Math.abs(dx)+Math.abs(dy)>7)dragged=true;if(!dragged)return;const r=root.getBoundingClientRect(),x=Math.max(4,Math.min(innerWidth-r.width-4,origin.left+dx)),y=Math.max(4,Math.min(innerHeight-r.height-4,origin.top+dy));root.style.left=x+"px";root.style.top=y+"px";root.style.right="auto";root.style.bottom="auto";e.preventDefault()});
const stop=e=>{if(pointer!==e.pointerId)return;if(dragged){const r=root.getBoundingClientRect();try{localStorage.setItem("anrsh_smart_robot_position",JSON.stringify({left:r.left,top:r.top}))}catch(_){}}pointer=null;origin=null};
launch.addEventListener("pointerup",stop);launch.addEventListener("pointercancel",stop);
try{const saved=JSON.parse(localStorage.getItem("anrsh_smart_robot_position")||"null");if(saved&&Number.isFinite(saved.left)&&Number.isFinite(saved.top)){root.style.left=Math.max(4,Math.min(innerWidth-100,saved.left))+"px";root.style.top=Math.max(4,Math.min(innerHeight-100,saved.top))+"px";root.style.right="auto";root.style.bottom="auto"}}catch(_){}
renderLanguage();const staticFallback=document.getElementById("anrsh-smart-robot-static-fallback");if(staticFallback)staticFallback.remove();new MutationObserver(renderLanguage).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
}catch(error){
 console.error("ANRSH smart robot failed to initialize:",error);
 window.__ANRSH_SMART_COMPANION__=false;
 if(document.body&&!document.getElementById("anrsh-smart-robot-error")){
  const fallback=document.createElement("button");fallback.id="anrsh-smart-robot-error";fallback.type="button";fallback.textContent="🤖 اسألني";
  fallback.setAttribute("style","position:fixed!important;right:12px!important;bottom:16px!important;z-index:2147483647!important;display:block!important;visibility:visible!important;opacity:1!important;background:#17324d!important;color:#fff!important;border:2px solid #d7a94f!important;border-radius:24px!important;padding:15px 18px!important;font: bold 16px Tahoma,Arial!important;box-shadow:0 6px 22px #0006!important");
  fallback.addEventListener("click",()=>alert("تعذر تشغيل نافذة الروبوت. أرسل لقطة الشاشة لفريق الدعم."));document.body.appendChild(fallback);
 }
}
})();