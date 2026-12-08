/* ANRSH AI — stable multilingual assistant, 2026-12-08 */
(()=>{"use strict";
if(window.__ANRSH_AI_STABLE_20261208__)return;
window.__ANRSH_AI_STABLE_20261208__=true;
const API="https://anrsh-presse-api.irched2521.workers.dev/api/ai/ask";
const $=id=>document.getElementById(id);
const lang=()=>{const v=(document.documentElement.lang||"ar").slice(0,2).toLowerCase();return ["ar","fr","en"].includes(v)?v:"ar";};
const words={
 ar:{title:"ANRSH AI — المساعد الذكي",hello:"مرحباً! أنا مساعد مجلة ANRSH. اكتب سؤالك وسأساعدك.",placeholder:"اكتب سؤالك هنا…",send:"إرسال السؤال",busy:"جارٍ البحث وإعداد الإجابة…",empty:"يرجى كتابة سؤالك أولاً.",error:"تعذر الاتصال بالمساعد حالياً. تحقق من الإنترنت ثم أعد المحاولة.",read:"🔊 قراءة الإجابة",stop:"⏹ إيقاف الصوت",note:"لا ترسل أرقام بطاقة التعريف أو الوثائق الشخصية."},
 fr:{title:"ANRSH AI — Assistant intelligent",hello:"Bienvenue ! Je suis l’assistant du magazine ANRSH. Posez votre question.",placeholder:"Écrivez votre question…",send:"Envoyer",busy:"Recherche et préparation de la réponse…",empty:"Veuillez saisir votre question.",error:"Assistant momentanément indisponible. Vérifiez votre connexion et réessayez.",read:"🔊 Lire la réponse",stop:"⏹ Arrêter la voix",note:"N’envoyez pas de numéro d’identité ni de document personnel."},
 en:{title:"ANRSH AI — Smart Assistant",hello:"Welcome! I’m the ANRSH magazine assistant. Ask me a question.",placeholder:"Type your question…",send:"Send question",busy:"Searching and preparing an answer…",empty:"Please enter a question.",error:"The assistant is temporarily unavailable. Check your connection and try again.",read:"🔊 Read answer",stop:"⏹ Stop voice",note:"Do not send ID numbers or personal documents."}
};
function init(){
 const panel=$("anrshAssistantPanel"),input=$("anrshAssistantQuestion"),answer=$("anrshAssistantAnswer"),close=$("anrshAssistantClose");
 if(!panel||!input||!answer||panel.dataset.stableAi==="1")return;
 panel.dataset.stableAi="1";
 const t=()=>words[lang()]||words.ar;
 // Replace the legacy draggable element to discard all older, competing click/drag handlers.
 let robot=$("anrshAssistantDraggable")||$("anrshAssistantOpen");
 if(robot){
  const fresh=robot.cloneNode(true);fresh.id="anrshAssistantDraggable";fresh.type="button";
  fresh.removeAttribute("style");fresh.dataset.livingReady="1";fresh.setAttribute("aria-label","افتح مساعد ANRSH الذكي");
  fresh.innerHTML='<span class="anrsh-ask-bubble">🤖 ANRSH AI</span><img src="./assets/anrsh-assistant.svg?v=20261208-4" alt="روبوت ANRSH">';
  robot.replaceWith(fresh);robot=fresh;
  // Dock the assistant beside the rotating city photos instead of covering the page.
  const dock=()=>{
   const heading=document.querySelector("#anrsh-city-gallery .anrsh-city-heading");
   if(!heading||!robot.isConnected)return false;
   heading.appendChild(robot);robot.classList.add("anrsh-ai-docked");robot.style.transform="none";return true;
  };
  if(!dock()){
   const observer=new MutationObserver(()=>{if(dock())observer.disconnect();});
   observer.observe(document.body,{childList:true,subtree:true});
  }
  // One reliable pointer-drag handler for touch and mouse.
  let activePointer=null,grabX=0,grabY=0,originX=0,originY=0,moved=false,suppressClick=false;
  const storageKey="anrsh_ai_robot_position_v2";
  try{
   const saved=JSON.parse(localStorage.getItem(storageKey)||"null");
   if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)){
    robot.classList.remove("anrsh-ai-docked");
    robot.classList.add("is-dragging");
    robot.style.left=Math.max(0,Math.min(innerWidth-70,saved.x))+"px";
    robot.style.top=Math.max(0,Math.min(innerHeight-70,saved.y))+"px";
    robot.style.right="auto";robot.style.bottom="auto";
   }
  }catch(_){}
  robot.addEventListener("pointerdown",e=>{
   if(e.pointerType==="mouse"&&e.button!==0)return;
   const r=robot.getBoundingClientRect();
   activePointer=e.pointerId;grabX=e.clientX-r.left;grabY=e.clientY-r.top;
   originX=e.clientX;originY=e.clientY;moved=false;
   try{robot.setPointerCapture(e.pointerId)}catch(_){}
   e.preventDefault();
  });
  robot.addEventListener("pointermove",e=>{
   if(activePointer!==e.pointerId)return;
   if(Math.abs(e.clientX-originX)+Math.abs(e.clientY-originY)>7)moved=true;
   if(!moved)return;
   robot.classList.remove("anrsh-ai-docked");
   robot.classList.add("is-dragging");
   const x=Math.max(4,Math.min(innerWidth-robot.offsetWidth-4,e.clientX-grabX));
   const y=Math.max(4,Math.min(innerHeight-robot.offsetHeight-4,e.clientY-grabY));
   robot.style.left=x+"px";robot.style.top=y+"px";
   robot.style.right="auto";robot.style.bottom="auto";robot.style.transform="none";
   e.preventDefault();
  });
  const finishDrag=e=>{
   if(activePointer===null||(e&&e.pointerId!==undefined&&e.pointerId!==activePointer))return;
   if(moved){
    const r=robot.getBoundingClientRect();
    try{localStorage.setItem(storageKey,JSON.stringify({x:r.left,y:r.top}));}catch(_){}
    suppressClick=true;setTimeout(()=>{suppressClick=false;},450);
   }else if(!robot.classList.contains("is-dragging")){
    robot.classList.add("anrsh-ai-docked");
   }
   activePointer=null;
  };
  robot.addEventListener("pointerup",finishDrag);
  robot.addEventListener("pointercancel",finishDrag);
  robot.addEventListener("lostpointercapture",finishDrag);
  robot.addEventListener("click",e=>{
   e.preventDefault();
   if(suppressClick){suppressClick=false;return;}
   panel.classList.add("open");input.focus();
  });
 }
 // Build one accessible form and keep the existing quick-question buttons.
 let form=$("anrshAiLiveForm");
 if(!form){form=document.createElement("form");form.id="anrshAiLiveForm";form.noValidate=true;input.insertAdjacentElement("beforebegin",form);form.appendChild(input);}
 input.type="text";input.autocomplete="off";input.setAttribute("dir","auto");
 let sendButton=form.querySelector('[type="submit"]');
 if(!sendButton){sendButton=document.createElement("button");sendButton.type="submit";sendButton.className="anrsh-ai-send";form.appendChild(sendButton);}
 let voiceRead=form.querySelector('[data-voice="read"]');
 if(!voiceRead){voiceRead=document.createElement("button");voiceRead.type="button";voiceRead.dataset.voice="read";form.appendChild(voiceRead);}
 let voiceStop=form.querySelector('[data-voice="stop"]');
 if(!voiceStop){voiceStop=document.createElement("button");voiceStop.type="button";voiceStop.dataset.voice="stop";form.appendChild(voiceStop);}
 let note=panel.querySelector(".anrsh-assistant-note");
 if(!note){note=document.createElement("p");note.className="anrsh-assistant-note";form.insertAdjacentElement("afterend",note);}
 const history=[];
 const refreshLabels=()=>{const x=t();panel.querySelector(".anrsh-assistant-head strong")&&(panel.querySelector(".anrsh-assistant-head strong").textContent=x.title);input.placeholder=x.placeholder;sendButton.textContent=x.send;voiceRead.textContent=x.read;voiceStop.textContent=x.stop;note.textContent=x.note;};
 refreshLabels();
 let busy=false;
 async function send(question){
  const q=String(question||"").trim();if(busy)return;
  if(q.length<2){answer.textContent=t().empty;input.focus();return;}
  busy=true;sendButton.disabled=true;answer.setAttribute("aria-busy","true");answer.textContent=t().busy;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),35000);
  try{
   const res=await fetch(API,{method:"POST",mode:"cors",cache:"no-store",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({question:q,language:lang(),history:history.slice(-6)}),signal:controller.signal});
   const data=await res.json();if(!res.ok||!data.ok||!data.answer)throw new Error(data.error||"Request failed");
   const result=String(data.answer).trim();answer.textContent=result;
   history.push({role:"user",content:q},{role:"assistant",content:result});if(history.length>12)history.splice(0,history.length-12);
  }catch(err){answer.textContent=t().error;}
  finally{clearTimeout(timer);busy=false;sendButton.disabled=false;answer.removeAttribute("aria-busy");}
 }
 form.addEventListener("submit",e=>{e.preventDefault();send(input.value);});
 input.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();form.requestSubmit?form.requestSubmit():send(input.value);}});
 panel.querySelectorAll("[data-answer]").forEach(b=>{b.addEventListener("click",()=>{const q=b.textContent.trim();input.value=q;send(q);});});
 form.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.voice==="stop"){if("speechSynthesis"in window)speechSynthesis.cancel();return;}
  if(b.dataset.voice==="read"){
   if(!("speechSynthesis"in window)){answer.textContent+="\n"+(lang()==="fr"?"La lecture vocale n’est pas prise en charge.":lang()==="en"?"Speech is not supported in this browser.":"ميزة القراءة الصوتية غير مدعومة في هذا المتصفح.");return;}
   const text=answer.textContent.trim();if(!text)return;
   const utterance=new SpeechSynthesisUtterance(text);utterance.lang=lang()==="fr"?"fr-FR":lang()==="en"?"en-US":"ar-DZ";
   speechSynthesis.cancel();speechSynthesis.speak(utterance);
  }
 });
 if(close&&!close.dataset.stableClose){close.dataset.stableClose="1";close.addEventListener("click",()=>panel.classList.remove("open"));}
 document.addEventListener("click",e=>{if(e.target.closest(".langs button,.mast-langs button"))setTimeout(refreshLabels,80);});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
