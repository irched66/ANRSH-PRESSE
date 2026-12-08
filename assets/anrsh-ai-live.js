(()=>{"use strict";
const API="https://anrsh-presse-api.irched2521.workers.dev/api/ai/ask";
const $=id=>document.getElementById(id);
function languageOf(value){if(/[\\u0600-\\u06FF]/.test(value))return"ar";if(/[àâçéèêëîïôûùüÿœæ]/i.test(value)||/\\b(le|la|les|bonjour|retraite|association|adhésion)\\b/i.test(value))return"fr";return"en";}
function init(){
 const panel=$("anrshAssistantPanel"),input=$("anrshAssistantQuestion"),answer=$("anrshAssistantAnswer");
 if(!panel||!input||!answer||panel.dataset.aiReady==="1")return;
 panel.dataset.aiReady="1";
 const close=$("anrshAssistantClose");let history=[];
 const form=document.createElement("form");form.className="anrsh-ai-actions";
 form.innerHTML='<button type="submit">إرسال السؤال</button><button type="button" data-voice="read">🔊 قراءة الإجابة</button><button type="button" data-voice="stop">إيقاف الصوت</button>';
 input.insertAdjacentElement("afterend",form);
 const ask=async(q)=>{
  q=String(q||"").trim();if(!q)return;
  const language=languageOf(q),previous=q;
  answer.textContent=language==="fr"?"Préparation de la réponse…":language==="en"?"Preparing an answer…":"⏳ جارٍ إعداد الإجابة…";
  input.value="";input.disabled=true;form.querySelector('[type="submit"]').disabled=true;
  try{
   const res=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({question:q,language,history}),mode:"cors",credentials:"omit",cache:"no-store",signal:AbortSignal.timeout(35000)});
   const data=await res.json().catch(()=>({}));
   if(!res.ok||!data.ok)throw new Error(data.error||("HTTP "+res.status));
   const reply=String(data.answer||"").trim();if(!reply)throw new Error("Empty answer");
   answer.textContent=reply;history.push({role:"user",content:previous},{role:"assistant",content:reply});history=history.slice(-8);
  }catch(e){
   console.error("ANRSH AI request failed:",e);
   answer.textContent=language==="fr"?"Le service IA est momentanément indisponible. Vérifiez la connexion et réessayez. Pour une confirmation administrative : anrsh1994@gmail.com ou 0657709457.":language==="en"?"The AI service is temporarily unavailable. Check your connection and try again. For official administrative confirmation: anrsh1994@gmail.com or 0657709457.":"تعذر الاتصال بخدمة الذكاء الاصطناعي. تحقق من الإنترنت ثم أعد المحاولة. للمعلومات الإدارية الرسمية: anrsh1994@gmail.com أو 0657709457.";
  }finally{input.disabled=false;form.querySelector('[type="submit"]').disabled=false;input.focus();}
 };
 input.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();ask(input.value)}});
 form.addEventListener("submit",e=>{e.preventDefault();ask(input.value)});
 form.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.voice==="stop"){if("speechSynthesis"in window)speechSynthesis.cancel();return;}if(b.dataset.voice==="read"){if(!("speechSynthesis"in window))return;const lang=languageOf(answer.textContent);const utterance=new SpeechSynthesisUtterance(answer.textContent);utterance.lang=lang==="ar"?"ar-DZ":lang==="fr"?"fr-FR":"en-US";speechSynthesis.cancel();speechSynthesis.speak(utterance);}});
 panel.querySelectorAll("[data-answer]").forEach(b=>b.addEventListener("click",()=>ask(b.textContent)));
 if(close)close.addEventListener("click",()=>panel.classList.remove("open"));
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();