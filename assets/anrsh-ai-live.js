/* ANRSH AI — reliable mobile assistant and search controls */
(()=>{"use strict";
if(window.__ANRSH_AI_LIVE_V3__)return;
window.__ANRSH_AI_LIVE_V3__=true;
const API="https://anrsh-presse-api.irched2521.workers.dev/api/ai/ask";
const $=id=>document.getElementById(id);
const language=()=>{const v=(document.documentElement.lang||"ar").slice(0,2).toLowerCase();return ["ar","fr","en"].includes(v)?v:"ar";};
const labels={
 ar:{title:"ANRSH AI — المساعد الذكي",hello:"مرحباً! أنا مساعد مجلة ANRSH. اكتب سؤالك وسأساعدك.",placeholder:"اكتب سؤالك هنا…",send:"إرسال السؤال",search:"بحث في الإنترنت",busy:"جارٍ إعداد الإجابة…",empty:"يرجى كتابة سؤالك أولاً.",error:"تعذر الاتصال بالمساعد حالياً. تحقق من الإنترنت ثم أعد المحاولة.",note:"لا ترسل أرقام بطاقة التعريف أو الوثائق الشخصية.",close:"إغلاق"},
 fr:{title:"ANRSH AI — Assistant intelligent",hello:"Bienvenue ! Posez votre question à l’assistant du magazine ANRSH.",placeholder:"Écrivez votre question…",send:"Envoyer",search:"Recherche Internet",busy:"Préparation de la réponse…",empty:"Veuillez saisir une question.",error:"Assistant momentanément indisponible. Vérifiez votre connexion.",note:"N’envoyez pas de numéro d’identité ni de document personnel.",close:"Fermer"},
 en:{title:"ANRSH AI — Smart Assistant",hello:"Welcome! Ask the ANRSH magazine assistant a question.",placeholder:"Type your question…",send:"Send question",search:"Web search",busy:"Preparing your answer…",empty:"Please enter a question.",error:"The assistant is temporarily unavailable. Check your connection.",note:"Do not send ID numbers or personal documents.",close:"Close"}
};
function init(){
 const panel=$("anrshAssistantPanel"),input=$("anrshAssistantQuestion"),answer=$("anrshAssistantAnswer");
 if(!panel||!input||!answer||panel.dataset.aiV3==="1")return;
 panel.dataset.aiV3="1";
 // Replace the legacy controls so old click/drag handlers cannot cancel the new click.
 const old=$("anrshAssistantDraggable")||$("anrshAssistantOpen");
 if(old){
  const robot=old.cloneNode(true);
  robot.id="anrshAssistantDraggable";robot.type="button";
  robot.removeAttribute("style");
  robot.innerHTML='<span class="anrsh-ask-bubble">🤖 اسألني!</span><img src="./assets/anrsh-assistant.svg?v=20261209-3" alt="روبوت ANRSH">';
  robot.setAttribute("aria-label","افتح مساعد ANRSH الذكي");
  robot.classList.remove("anrsh-ai-docked","is-dragging");
  robot.style.position="fixed";robot.style.right="12px";robot.style.left="auto";robot.style.bottom="14px";robot.style.top="auto";robot.style.zIndex="2147483000";
  old.replaceWith(robot);
  let activePointer=null,downX=0,downY=0,offsetX=0,offsetY=0,dragged=false,suppressClick=false;
  try{const saved=JSON.parse(localStorage.getItem("anrsh_ai_robot_position_v3")||"null");if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)){robot.style.left=Math.max(4,Math.min(innerWidth-robot.offsetWidth-4,saved.x))+"px";robot.style.top=Math.max(4,Math.min(innerHeight-robot.offsetHeight-4,saved.y))+"px";robot.style.right="auto";robot.style.bottom="auto";}}catch(_){}
  robot.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;const r=robot.getBoundingClientRect();activePointer=e.pointerId;downX=e.clientX;downY=e.clientY;offsetX=e.clientX-r.left;offsetY=e.clientY-r.top;dragged=false;try{robot.setPointerCapture(e.pointerId)}catch(_){}});
  robot.addEventListener("pointermove",e=>{if(activePointer!==e.pointerId)return;if(Math.abs(e.clientX-downX)+Math.abs(e.clientY-downY)>7)dragged=true;if(!dragged)return;robot.classList.add("is-dragging");robot.style.left=Math.max(4,Math.min(innerWidth-robot.offsetWidth-4,e.clientX-offsetX))+"px";robot.style.top=Math.max(4,Math.min(innerHeight-robot.offsetHeight-4,e.clientY-offsetY))+"px";robot.style.right="auto";robot.style.bottom="auto";e.preventDefault();});
  const finishDrag=e=>{if(activePointer===null||(e&&e.pointerId!==undefined&&e.pointerId!==activePointer))return;activePointer=null;if(dragged){const r=robot.getBoundingClientRect();try{localStorage.setItem("anrsh_ai_robot_position_v3",JSON.stringify({x:r.left,y:r.top}));}catch(_){}suppressClick=true;setTimeout(()=>{suppressClick=false;},450);}};
  robot.addEventListener("pointerup",finishDrag);robot.addEventListener("pointercancel",finishDrag);
  robot.addEventListener("click",e=>{e.preventDefault();if(suppressClick){suppressClick=false;return;}if(dragged){dragged=false;return;}panel.classList.add("open");input.focus({preventScroll:true});});
 }
 const close=$("anrshAssistantClose");
 if(close){const fresh=close.cloneNode(true);close.replaceWith(fresh);fresh.addEventListener("click",()=>panel.classList.remove("open"));}
 let form=$("anrshAiLiveForm");
 if(!form){
  form=document.createElement("form");form.id="anrshAiLiveForm";form.noValidate=true;
  input.insertAdjacentElement("beforebegin",form);form.appendChild(input);
 }
 input.type="text";input.autocomplete="off";input.placeholder=labels[language()].placeholder;input.setAttribute("dir","auto");
 let send=form.querySelector('[type="submit"]');
 if(!send){send=document.createElement("button");send.type="submit";send.className="anrsh-ai-send";form.appendChild(send);}
 let search=form.querySelector('[data-ai-search]');
 if(!search){search=document.createElement("button");search.type="button";search.dataset.aiSearch="1";search.className="anrsh-ai-search";form.appendChild(search);}
 let note=panel.querySelector(".anrsh-assistant-note");
 if(!note){note=document.createElement("p");note.className="anrsh-assistant-note";form.insertAdjacentElement("afterend",note);}
 const refresh=()=>{const t=labels[language()];const h=panel.querySelector(".anrsh-assistant-head strong");if(h)h.textContent=t.title;input.placeholder=t.placeholder;send.textContent=t.send;search.textContent=t.search;note.textContent=t.note;};
 refresh();
 const history=[];let busy=false;
 async function ask(q){
  q=String(q||"").trim();if(busy)return;
  if(q.length<2){answer.textContent=labels[language()].empty;input.focus();return;}
  busy=true;send.disabled=true;search.disabled=true;answer.setAttribute("aria-busy","true");answer.textContent=labels[language()].busy;
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),40000);
  try{
   const res=await fetch(API,{method:"POST",mode:"cors",cache:"no-store",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({question:q,language:language(),history:history.slice(-6)}),signal:controller.signal});
   const data=await res.json();
   if(!res.ok||!data.ok||!data.answer)throw new Error(data.error||"Assistant request failed");
   const result=String(data.answer).trim();answer.textContent=result;
   history.push({role:"user",content:q},{role:"assistant",content:result});if(history.length>12)history.splice(0,history.length-12);
  }catch(err){answer.textContent=labels[language()].error;}
  finally{clearTimeout(timer);busy=false;send.disabled=false;search.disabled=false;answer.removeAttribute("aria-busy");}
 }
 form.addEventListener("submit",e=>{e.preventDefault();ask(input.value);});
 search.addEventListener("click",()=>{const q=input.value.trim();if(!q){input.focus();answer.textContent=labels[language()].empty;return;}window.open("https://www.google.com/search?q="+encodeURIComponent(q),"_blank","noopener,noreferrer");});
 input.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();form.requestSubmit();}});
 panel.querySelectorAll("[data-answer]").forEach(b=>{const fresh=b.cloneNode(true);b.replaceWith(fresh);fresh.addEventListener("click",()=>{input.value=fresh.textContent.trim();ask(input.value);});});
 document.addEventListener("click",e=>{if(e.target.closest(".langs button,.mast-langs button"))setTimeout(refresh,100);});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
