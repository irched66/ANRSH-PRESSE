(()=>{"use strict";
const API="https://anrsh-presse-ai-preview.irched2521.workers.dev/api/ask";
const $=id=>document.getElementById(id);
function init(){
 const panel=$("anrshAssistantPanel"),robot=$("anrshAssistantDraggable")||$("anrshAssistantOpen"),input=$("anrshAssistantQuestion"),answer=$("anrshAssistantAnswer");
 if(!panel||!input||!answer)return;
 if(panel.dataset.aiReady==="1")return;panel.dataset.aiReady="1";
 const close=$("anrshAssistantClose");
 const ask=async(q)=>{
  q=String(q||"").trim();if(!q)return;
  answer.textContent="⏳ جارٍ إعداد الإجابة…";
  input.value="";
  try{
   const res=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:q})});
   const data=await res.json();
   if(!res.ok||!data.ok)throw new Error(data.error||"AI unavailable");
   answer.textContent=data.answer||"لم تصل إجابة.";
  }catch(e){answer.textContent="تعذر الاتصال بالمساعد الذكي حالياً. يرجى المحاولة بعد قليل، وللمعلومات الإدارية النهائية تواصلوا مع الجمعية عبر anrsh1994@gmail.com أو 0657709457.";}
 };
 const form=document.createElement("form");form.className="anrsh-ai-actions";form.innerHTML='<button type="submit">إرسال السؤال</button><button type="button" data-voice="read">🔊 قراءة الإجابة</button><button type="button" data-voice="stop">إيقاف الصوت</button>';
 input.insertAdjacentElement("afterend",form);
 input.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();ask(input.value)}});
 form.addEventListener("submit",e=>{e.preventDefault();ask(input.value)});
 form.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.voice==="stop"){speechSynthesis?.cancel();return;}if(b.dataset.voice==="read"){if(!("speechSynthesis"in window))return;const u=new SpeechSynthesisUtterance(answer.textContent);u.lang=/[\u0600-\u06FF]/.test(answer.textContent)?"ar-DZ":/[\u0600-\u06FF]/.test(input.value)?"ar-DZ":/\b(le|la|les|bonjour|retraite)\b/i.test(answer.textContent)?"fr-FR":"en-US";speechSynthesis.cancel();speechSynthesis.speak(u);}});
 panel.querySelectorAll("[data-answer]").forEach(b=>b.addEventListener("click",()=>ask(b.textContent)));
 if(robot){robot.addEventListener("click",()=>{panel.classList.add("open");setTimeout(()=>input.focus(),100)});}
 if(close)close.addEventListener("click",()=>panel.classList.remove("open"));
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();