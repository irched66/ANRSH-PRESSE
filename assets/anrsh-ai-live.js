/* ANRSH ROBOT MULTIFONCTION — conflict-safe controller */
(()=>{"use strict";
if(window.__ANRSH_ROBOT_CONTROLLER_V4__)return;window.__ANRSH_ROBOT_CONTROLLER_V4__=true;
const $=id=>document.getElementById(id),API="https://anrsh-presse-api.irched2521.workers.dev/api/ai/ask";
const L={
 ar:{title:"ANRSH ROBOT MULTIFONCTION",placeholder:"اكتب سؤالك هنا…",send:"إرسال السؤال",search:"بحث في الإنترنت",translate:"ترجمة",read:"قراءة صوتية",stop:"إيقاف الصوت",note:"لا ترسل أرقام الهوية أو الوثائق الشخصية.",busy:"جارٍ إعداد الإجابة…",empty:"اكتب سؤالك أولاً.",error:"تعذر الاتصال بالمساعد. تحقق من الاتصال وإعدادات الخدمة."},
 fr:{title:"ANRSH ROBOT MULTIFONCTION",placeholder:"Écrivez votre question…",send:"Envoyer",search:"Recherche web",translate:"Traduire",read:"Lecture audio",stop:"Arrêter",note:"N’envoyez pas de numéro d’identité ni de document personnel.",busy:"Préparation de la réponse…",empty:"Veuillez saisir une question.",error:"Connexion au service impossible. Vérifiez la configuration."},
 en:{title:"ANRSH ROBOT MULTIFONCTION",placeholder:"Type your question…",send:"Send question",search:"Web search",translate:"Translate",read:"Read aloud",stop:"Stop voice",note:"Do not send ID numbers or personal documents.",busy:"Preparing your answer…",empty:"Please enter a question.",error:"Could not connect to the assistant. Check service configuration."}
};
const lang=()=>{let x=(document.documentElement.lang||"ar").slice(0,2).toLowerCase();return L[x]?x:"ar";};
function init(){
 const panel=$("anrshAssistantPanel"),input=$("anrshAssistantQuestion"),answer=$("anrshAssistantAnswer");
 let robot=$("anrshAssistantDraggable");
 if(!panel||!input||!answer||panel.dataset.robotV4)return;
 if(!robot){
  robot=document.createElement("button");robot.type="button";robot.id="anrshAssistantDraggable";
  robot.setAttribute("aria-label","اسحب الروبوت أو اضغط لفتح مساعد ANRSH");
  robot.innerHTML='<span class="anrsh-ask-bubble">🤖 اسألني!</span><img src="./assets/anrsh-assistant.svg?v=20261209-robot4" alt="روبوت ANRSH">';
  document.body.appendChild(robot);
 }
 // Always refresh the mascot image, including when an older robot button already exists in the page.
 const mascot=robot.querySelector("img");
 if(mascot){mascot.src="./assets/anrsh-assistant.svg?v=20261209-robot4-final";mascot.alt="روبوت المساعدة المرح ANRSH";}
 panel.dataset.robotV4="1";
 // Keep the existing robot node: replacing it breaks other legacy references.
 robot.style.setProperty("touch-action","none","important");
 robot.style.setProperty("pointer-events","auto","important");
 robot.style.setProperty("user-select","none","important");
 robot.querySelectorAll("*").forEach(n=>n.style.setProperty("pointer-events","none","important"));
 let active=null,originX=0,originY=0,startX=0,startY=0,moved=false,suppress=false;
 // Ignore stale legacy drag offsets that could place the mascot outside the phone viewport.
 try{localStorage.removeItem("anrsh_robot_comment_position");localStorage.removeItem("anrsh_robot_position_v4")}catch(_){}
 robot.style.setProperty("transform","none","important");
 const base=()=>{const r=robot.getBoundingClientRect();return {x:r.left,y:r.top}};
 const down=e=>{
  if(e.pointerType==="mouse"&&e.button!==0)return;
  active=e.pointerId;const b=base();originX=b.x;originY=b.y;startX=e.clientX;startY=e.clientY;moved=false;
  try{robot.setPointerCapture(e.pointerId)}catch(_){}
  e.preventDefault();e.stopImmediatePropagation();
 };
 const move=e=>{
  if(active!==e.pointerId)return;
  const dx=e.clientX-startX,dy=e.clientY-startY;
  if(Math.abs(dx)+Math.abs(dy)>6)moved=true;
  if(moved){
   const x=Math.max(4,Math.min(innerWidth-robot.offsetWidth-4,originX+dx));
   const y=Math.max(4,Math.min(innerHeight-robot.offsetHeight-4,originY+dy));
   robot.style.setProperty("transform","translate3d("+(x-originX)+"px,"+(y-originY)+"px,0)","important");
   robot.dataset.robotX=x;robot.dataset.robotY=y;
  }
  e.preventDefault();e.stopImmediatePropagation();
 };
 const up=e=>{
  if(active!==e.pointerId)return;
  if(moved){const x=Number(robot.dataset.robotX),y=Number(robot.dataset.robotY);try{localStorage.setItem("anrsh_robot_position_v4",JSON.stringify({x,y}))}catch(_){}suppress=true;setTimeout(()=>suppress=false,500);}
  active=null;e.stopImmediatePropagation();
 };
 robot.addEventListener("pointerdown",down,true);
 robot.addEventListener("pointermove",move,true);
 robot.addEventListener("pointerup",up,true);
 robot.addEventListener("pointercancel",up,true);
 robot.addEventListener("lostpointercapture",up,true);
 robot.addEventListener("click",e=>{
  e.preventDefault();e.stopImmediatePropagation();
  if(suppress){suppress=false;return;}
  panel.removeAttribute("aria-hidden");panel.classList.add("open");panel.style.setProperty("display","block","important");
  input.focus({preventScroll:true});
 },true);
 // Ensure the panel is above page overlays and all controls are real form controls.
 panel.style.setProperty("z-index","2147483646","important");
 let form=$("anrshRobotForm");
 if(!form){form=document.createElement("form");form.id="anrshRobotForm";form.noValidate=true;input.parentNode.insertBefore(form,input);form.appendChild(input);}
 input.type="text";input.autocomplete="off";input.setAttribute("dir","auto");
 const control=(tag,id,cls)=>{let e=$(id);if(!e){e=document.createElement(tag);e.id=id;e.className=cls;form.appendChild(e)}return e};
 const provider=control("select","anrshRobotProvider","anrsh-robot-control");
 if(!provider.options.length)provider.innerHTML='<option value="auto">AUTO</option><option value="openai">ChatGPT</option><option value="claude">Claude</option><option value="gemini">Gemini</option>';
 const target=control("select","anrshRobotTarget","anrsh-robot-control");
 if(!target.options.length)target.innerHTML='<option value="ar">العربية</option><option value="fr">Français</option><option value="en">English</option>';
 const send=control("button","anrshRobotSend","anrsh-robot-button");send.type="submit";
 const search=control("button","anrshRobotSearch","anrsh-robot-button");search.type="button";
 const trans=control("button","anrshRobotTranslate","anrsh-robot-button");trans.type="button";
 const speak=control("button","anrshRobotSpeak","anrsh-robot-button");speak.type="button";
 const stop=control("button","anrshRobotStop","anrsh-robot-button");stop.type="button";
 let note=panel.querySelector(".anrsh-assistant-note");if(!note){note=document.createElement("p");note.className="anrsh-assistant-note";form.insertAdjacentElement("afterend",note)}
 const refresh=()=>{const t=L[lang()],h=panel.querySelector(".anrsh-assistant-head strong");if(h)h.textContent=t.title;input.placeholder=t.placeholder;send.textContent=t.send;search.textContent="🌐 "+t.search;trans.textContent="文 "+t.translate;speak.textContent="🔊 "+t.read;stop.textContent="■ "+t.stop;note.textContent=t.note};
 refresh();let busy=false;const history=[];
 async function ask(q){q=String(q||"").trim();if(q.length<2){answer.textContent=L[lang()].empty;input.focus();return}if(busy)return;busy=true;[send,search,trans].forEach(b=>b.disabled=true);answer.textContent=L[lang()].busy;const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),45000);
  try{const r=await fetch(API,{method:"POST",mode:"cors",cache:"no-store",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({question:q,language:lang(),provider:provider.value,history:history.slice(-6)}),signal:ac.signal});const d=await r.json();if(!r.ok||!d.ok||!d.answer)throw Error("assistant");answer.textContent=d.answer+(d.provider?"\n\n— "+d.provider:"");history.push({role:"user",content:q},{role:"assistant",content:d.answer});if(history.length>12)history.splice(0,history.length-12)}
  catch(_){answer.textContent=L[lang()].error}finally{clearTimeout(timer);busy=false;[send,search,trans].forEach(b=>b.disabled=false)}
 }
 form.addEventListener("submit",e=>{e.preventDefault();e.stopPropagation();ask(input.value)});
 search.addEventListener("click",()=>{const q=input.value.trim();if(!q){input.focus();return}window.open("https://www.google.com/search?q="+encodeURIComponent(q),"_blank","noopener,noreferrer")});
 trans.addEventListener("click",()=>{const q=input.value.trim();if(!q){input.focus();return}const n={ar:"Arabic",fr:"French",en:"English"};ask("Translate the following text accurately into "+n[target.value]+":\n"+q)});
 speak.addEventListener("click",()=>{if(!("speechSynthesis"in window)){answer.textContent+="\nSpeech is unavailable in this browser.";return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(answer.textContent);u.lang=lang()==="ar"?"ar-DZ":lang()==="fr"?"fr-FR":"en-US";speechSynthesis.speak(u)});
 stop.addEventListener("click",()=>{if("speechSynthesis"in window)speechSynthesis.cancel()});
 const close=$("anrshAssistantClose");if(close){close.style.setProperty("pointer-events","auto","important");close.style.setProperty("position","relative","important");close.style.setProperty("z-index","2147483647","important");const closePanel=e=>{if(e){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation()}panel.classList.remove("open");panel.setAttribute("aria-hidden","true");panel.style.setProperty("display","none","important");const nav=document.querySelector(".nav"),folder=$("navMenuToggle");if(nav)nav.classList.remove("is-expanded");if(folder){folder.setAttribute("aria-expanded","false");const icon=folder.querySelector(".nav-menu-icon");if(icon)icon.textContent="📁"}};close.addEventListener("pointerdown",closePanel,true);close.addEventListener("pointerup",closePanel,true);close.addEventListener("click",closePanel,true)}
 document.addEventListener("click",e=>{if(e.target.closest(".langs button,.mast-langs button"))setTimeout(refresh,100)});
}
function boot(){init();if(!$("anrshAssistantDraggable"))setTimeout(init,800)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
setTimeout(boot,1200);setTimeout(boot,2600);
})();
