(()=>{"use strict";
const API="https://anrsh-presse-ai-preview.irched2521.workers.dev/api/ask";
const $=id=>document.getElementById(id);
function init(){
 const panel=$("anrshAssistantPanel"),input=$("anrshAssistantQuestion"),answer=$("anrshAssistantAnswer"),close=$("anrshAssistantClose");
 if(!panel||!input||!answer)return;
 if(panel.dataset.aiReady==="fixed-20261208")return;
 panel.dataset.aiReady="fixed-20261208";
 // Rebuild the floating robot to clear conflicting handlers from older drag scripts.
 let robot=$("anrshAssistantDraggable")||$("anrshAssistantOpen");
 if(robot){
  const fresh=robot.cloneNode(true);
  fresh.id="anrshAssistantDraggable";
  fresh.removeAttribute("style");
  fresh.setAttribute("type","button");
  fresh.setAttribute("aria-label","اسحب الروبوت أو اضغط لفتح مساعد ANRSH");
  fresh.innerHTML='<span class="anrsh-ask-bubble">🤖 اسألني!</span><img src="./assets/anrsh-assistant.svg?v=20261208-2" alt="روبوت ANRSH">';
  robot.replaceWith(fresh); robot=fresh;
  let startX=0,startY=0,originX=0,originY=0,active=null,moved=false;
  try{const p=JSON.parse(localStorage.getItem("anrsh_robot_position_v2")||"null");if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)){originX=p.x;originY=p.y;}}catch(_){}
  const paint=()=>{robot.style.transform="translate3d("+originX+"px,"+originY+"px,0)";};paint();
  robot.addEventListener("pointerdown",e=>{
   if(e.pointerType==="mouse"&&e.button!==0)return;
   active=e.pointerId;startX=e.clientX-originX;startY=e.clientY-originY;moved=false;
   try{robot.setPointerCapture(active)}catch(_){}
  });
  robot.addEventListener("pointermove",e=>{
   if(active!==e.pointerId)return;
   const x=e.clientX-startX,y=e.clientY-startY;
   if(Math.abs(x-originX)+Math.abs(y-originY)>7)moved=true;
   if(moved){originX=x;originY=y;paint();e.preventDefault();}
  });
  const end=e=>{
   if(active===null||(e&&e.pointerId!==undefined&&e.pointerId!==active))return;
   if(moved)try{localStorage.setItem("anrsh_robot_position_v2",JSON.stringify({x:originX,y:originY}))}catch(_){}
   active=null;
  };
  robot.addEventListener("pointerup",end);robot.addEventListener("pointercancel",end);
  robot.addEventListener("click",e=>{
   if(moved){e.preventDefault();e.stopImmediatePropagation();moved=false;return;}
   panel.classList.add("open");input.focus();
  });
 }
 let form=$("anrshAiLiveForm");
 if(!form){
  form=document.createElement("form");form.id="anrshAiLiveForm";form.className="anrsh-ai-actions";
  form.innerHTML='<button type="submit" class="anrsh-ai-send">تأكيد وإرسال السؤال</button><button type="button" data-voice="read">🔊 قراءة الإجابة</button><button type="button" data-voice="stop">⏹ إيقاف الصوت</button>';
  input.insertAdjacentElement("afterend",form);
 }
 const send=async q=>{
  q=String(q||"").trim();if(!q)return;
  answer.textContent="⏳ جارٍ إعداد الإجابة…";
  const sendButton=form.querySelector('[type="submit"]');if(sendButton){sendButton.disabled=true;sendButton.textContent="جارٍ الإرسال…";}
  try{
   const res=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:q})});
   const data=await res.json();if(!res.ok||!data.ok)throw new Error(data.error||"AI unavailable");
   answer.textContent=data.answer||"لم تصل إجابة.";
  }catch(_){answer.textContent="تعذر الاتصال بالمساعد الذكي حالياً. يرجى المحاولة لاحقاً. للمعلومات الإدارية النهائية: anrsh1994@gmail.com أو 0657709457.";}
  finally{if(sendButton){sendButton.disabled=false;sendButton.textContent="تأكيد وإرسال السؤال";}}
 };
 form.addEventListener("submit",e=>{e.preventDefault();send(input.value);});
 input.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();send(input.value);}});
 form.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.voice==="stop"){if("speechSynthesis"in window)speechSynthesis.cancel();return;}
  if(b.dataset.voice==="read"){
   if(!("speechSynthesis"in window)){answer.textContent+="\nميزة القراءة الصوتية غير مدعومة في هذا المتصفح.";return;}
   const t=answer.textContent,u=new SpeechSynthesisUtterance(t);
   u.lang=/[\u0600-\u06FF]/.test(t)?"ar-SA":/\b(le|la|les|bonjour|retraite)\b/i.test(t)?"fr-FR":"en-US";
   speechSynthesis.cancel();speechSynthesis.speak(u);
  }
 });
 panel.querySelectorAll("[data-answer]").forEach(b=>b.addEventListener("click",()=>send(b.textContent)));
 if(close&&!close.dataset.aiCloseFixed){close.dataset.aiCloseFixed="1";close.addEventListener("click",()=>panel.classList.remove("open"));}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();