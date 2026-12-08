(()=>{"use strict";
const API="https://anrsh-presse-api.irched2521.workers.dev/api/ai/ask";
const copy={
 ar:{ask:"🤖 اسأل ANRSH",title:"مساعد مجلة ANRSH",provider:"اختر الذكاء الاصطناعي",close:"إغلاق",placeholder:"اكتب سؤالك هنا…",send:"إرسال",welcome:"مرحباً! أنا مساعد مجلة ANRSH. اختر Workers AI أو ChatGPT أو Claude أو Gemini واسألني عن محتوى المجلة أو معلومات عامة.",privacy:"لا ترسل أرقام الهوية أو الوثائق أو المعلومات الشخصية. المساعد ليس جهة رسمية ولا يعوّض تأكيد المعلومات لدى CNR أو الإدارات المختصة.",wait:"أبحث عن إجابة…",failed:"تعذّر الحصول على إجابة الآن. تحقق من إعدادات الخدمة أو أعد المحاولة."},
 fr:{ask:"🤖 Demander à ANRSH",title:"Assistant du magazine ANRSH",provider:"Choisir l’IA",close:"Fermer",placeholder:"Écrivez votre question…",send:"Envoyer",welcome:"Bienvenue ! Choisissez Workers AI, ChatGPT, Claude ou Gemini et posez une question sur le magazine ou une question générale.",privacy:"N’envoyez pas de numéro d’identité, de document ni d’information personnelle. Cet assistant n’est pas un service officiel et ne remplace pas une confirmation auprès de la CNR ou des administrations.",wait:"Recherche d’une réponse…",failed:"Impossible d’obtenir une réponse. Vérifiez la configuration ou réessayez."},
 en:{ask:"🤖 Ask ANRSH",title:"ANRSH Magazine Assistant",provider:"Choose AI",close:"Close",placeholder:"Type your question…",send:"Send",welcome:"Welcome! Choose Workers AI, ChatGPT, Claude or Gemini and ask about the magazine or a general topic.",privacy:"Do not send ID numbers, documents, or personal information. This assistant is not an official authority and cannot replace confirmation from CNR or relevant administrations.",wait:"Finding an answer…",failed:"Could not get an answer. Check service configuration or try again."}
};
const lang=()=>{const x=(document.documentElement.lang||"ar").slice(0,2).toLowerCase();return copy[x]?x:"ar"};
function boot(){
 if(!document.body||document.getElementById("anrshAiCompanion"))return;
 let currentLang=lang(),t=copy[currentLang];
 const root=document.createElement("div");root.id="anrshAiCompanion";root.dir=currentLang==="ar"?"rtl":"ltr";
 const robot=document.createElement("button");robot.type="button";robot.id="anrshAiRobot";robot.setAttribute("aria-label",t.ask);
 robot.innerHTML='<span></span><img src="./assets/anrsh-assistant.svg?v=anr20261207" alt="ANRSH assistant">';
 robot.querySelector("span").textContent=t.ask;
 const panel=document.createElement("section");panel.id="anrshAiPanel";panel.setAttribute("role","dialog");panel.setAttribute("aria-label",t.title);
 panel.innerHTML='<div id="anrshAiHeader"><strong></strong><button id="anrshAiClose" type="button" aria-label="'+t.close+'">×</button></div><div id="anrshAiProviderRow"><label for="anrshAiProvider"></label><select id="anrshAiProvider"><option value="workersai">Workers AI (Cloudflare)</option><option value="chatgpt">ChatGPT</option><option value="claude">Claude</option><option value="gemini">Gemini</option></select></div><div id="anrshAiMessages" aria-live="polite"></div><form id="anrshAiForm"><textarea id="anrshAiQuestion" rows="1" maxlength="1800"></textarea><button id="anrshAiSend" type="submit"></button></form><p id="anrshAiPrivacy"></p>';
 panel.querySelector("#anrshAiHeader strong").textContent=t.title;
 panel.querySelector("#anrshAiProviderRow label").textContent=t.provider;
 panel.querySelector("#anrshAiQuestion").placeholder=t.placeholder;
 panel.querySelector("#anrshAiSend").textContent=t.send;
 panel.querySelector("#anrshAiPrivacy").textContent=t.privacy;
 root.append(robot);document.body.append(panel,root);
 const refreshLanguage=()=>{const next=lang();if(next===currentLang)return;currentLang=next;t=copy[next];root.dir=next==="ar"?"rtl":"ltr";robot.setAttribute("aria-label",t.ask);robot.querySelector("span").textContent=t.ask;panel.setAttribute("aria-label",t.title);panel.querySelector("#anrshAiHeader strong").textContent=t.title;panel.querySelector("#anrshAiClose").setAttribute("aria-label",t.close);panel.querySelector("#anrshAiProviderRow label").textContent=t.provider;input.placeholder=t.placeholder;send.textContent=t.send;panel.querySelector("#anrshAiPrivacy").textContent=t.privacy;};
 const languageObserver=new MutationObserver(refreshLanguage);languageObserver.observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
 const messages=panel.querySelector("#anrshAiMessages"),form=panel.querySelector("#anrshAiForm"),input=panel.querySelector("#anrshAiQuestion"),send=panel.querySelector("#anrshAiSend"),provider=panel.querySelector("#anrshAiProvider");
 const history=[];
 const add=(role,value,sources=[])=>{const bubble=document.createElement("div");bubble.className="anrsh-ai-message "+role;bubble.textContent=value;messages.appendChild(bubble);if(sources.length){const s=document.createElement("div");s.className="anrsh-ai-sources";s.textContent=(lang()==="ar"?"مصادر من المجلة: ":lang()==="fr"?"Sources du magazine : ":"Magazine sources: ")+sources.join("، ");bubble.appendChild(s);}messages.scrollTop=messages.scrollHeight;return bubble;};
 add("assistant",t.welcome);

 panel.querySelector("#anrshAiClose").addEventListener("click",()=>panel.classList.remove("open"));
 form.addEventListener("submit",async e=>{
  e.preventDefault();const question=input.value.trim();if(question.length<2||send.disabled)return;
  const selected=provider.value;add("user",question);input.value="";send.disabled=true;
  const waiting=add("assistant",t.wait);
  const prior=history.slice(-6);
  try{
   const response=await fetch(API,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({question,language:lang(),provider:selected,history:prior})});
   const data=await response.json().catch(()=>({}));
   if(!response.ok||!data.ok||!data.answer)throw new Error(data.error||t.failed);
   waiting.textContent=data.answer;
   if(Array.isArray(data.sources)&&data.sources.length){const s=document.createElement("div");s.className="anrsh-ai-sources";s.textContent=(lang()==="ar"?"مصادر من المجلة: ":lang()==="fr"?"Sources du magazine : ":"Magazine sources: ")+data.sources.join("، ");waiting.appendChild(s);}
   history.push({role:"user",content:question},{role:"assistant",content:data.answer});
  }catch(err){waiting.textContent=err.message||t.failed;}
  finally{send.disabled=false;input.focus();}
 });
 let active=null,startX=0,startY=0,offsetX=0,offsetY=0,moved=false;
 try{const p=JSON.parse(localStorage.getItem("anrsh_ai_robot_position")||"null");if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)){offsetX=p.x;offsetY=p.y;root.style.transform="translate("+offsetX+"px,"+offsetY+"px)";}}catch(_){}
 robot.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;active=e.pointerId;startX=e.clientX-offsetX;startY=e.clientY-offsetY;moved=false;robot.classList.add("dragging");try{robot.setPointerCapture(active)}catch(_){}});
 robot.addEventListener("pointermove",e=>{if(active!==e.pointerId)return;const x=e.clientX-startX,y=e.clientY-startY;if(Math.abs(x-offsetX)+Math.abs(y-offsetY)>7)moved=true;if(moved){offsetX=x;offsetY=y;root.style.transform="translate("+x+"px,"+y+"px)";e.preventDefault();}});
 const end=e=>{if(active===null||(e&&e.pointerId!==undefined&&e.pointerId!==active))return;if(moved){try{localStorage.setItem("anrsh_ai_robot_position",JSON.stringify({x:offsetX,y:offsetY}));}catch(_){}}active=null;robot.classList.remove("dragging");};
 robot.addEventListener("pointerup",end);robot.addEventListener("pointercancel",end);robot.addEventListener("lostpointercapture",end);
 robot.addEventListener("click",e=>{if(moved){e.preventDefault();e.stopImmediatePropagation();moved=false;return;}panel.classList.toggle("open");});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
