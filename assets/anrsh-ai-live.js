/* ANRSH ROBOT MULTIFONCTION 2027 */
(()=>{"use strict";
if(window.__ANRSH_ROBOT_MULTI_2027__)return;window.__ANRSH_ROBOT_MULTI_2027__=true;
const API="https://anrsh-presse-api.irched2521.workers.dev/api/ai/ask", $=id=>document.getElementById(id);
const words={
 ar:{title:"ANRSH ROBOT MULTIFONCTION",hello:"مرحباً! أنا مساعد ANRSH متعدد الوظائف. كيف أساعدك؟",placeholder:"اكتب سؤالك أو النص هنا…",send:"إرسال",web:"بحث الويب",translate:"ترجمة",read:"🔊 قراءة",stop:"إيقاف الصوت",note:"لا ترسل أرقام بطاقة التعريف أو الوثائق الشخصية.",busy:"جارٍ إعداد الإجابة…",empty:"اكتب سؤالك أولاً.",error:"تعذر الاتصال بالخدمة. تحقق من الإنترنت أو إعدادات المحركات.",auto:"تلقائي",openai:"ChatGPT",claude:"Claude",gemini:"Gemini",to:"الترجمة إلى",translated:"ترجم النص التالي ترجمة دقيقة إلى"},
 fr:{title:"ANRSH ROBOT MULTIFONCTION",hello:"Bienvenue ! Je suis l’assistant multifonction ANRSH.",placeholder:"Écrivez votre question ou texte…",send:"Envoyer",web:"Recherche web",translate:"Traduire",read:"🔊 Écouter",stop:"Arrêter",note:"N’envoyez pas de numéro d’identité ni de document personnel.",busy:"Préparation de la réponse…",empty:"Veuillez saisir votre texte.",error:"Service indisponible. Vérifiez la connexion ou la configuration des moteurs.",auto:"Auto",openai:"ChatGPT",claude:"Claude",gemini:"Gemini",to:"Traduire vers",translated:"Traduisez précisément le texte suivant en"},
 en:{title:"ANRSH ROBOT MULTIFONCTION",hello:"Welcome! I’m the ANRSH multifunction assistant.",placeholder:"Type your question or text…",send:"Send",web:"Web search",translate:"Translate",read:"🔊 Read",stop:"Stop voice",note:"Do not send ID numbers or personal documents.",busy:"Preparing your answer…",empty:"Please enter some text.",error:"Service unavailable. Check your connection or provider configuration.",auto:"Auto",openai:"ChatGPT",claude:"Claude",gemini:"Gemini",to:"Translate to",translated:"Translate the following text accurately into"}
};
const lang=()=>{const x=(document.documentElement.lang||"ar").slice(0,2).toLowerCase();return words[x]?x:"ar";};
function init(){
 const panel=$("anrshAssistantPanel"),input=$("anrshAssistantQuestion"),answer=$("anrshAssistantAnswer");if(!panel||!input||!answer||panel.dataset.multi2027)return;panel.dataset.multi2027="1";
 const t=()=>words[lang()];
 const old=$("anrshAssistantDraggable")||$("anrshAssistantOpen");
 if(old){const robot=old.cloneNode(true);robot.id="anrshAssistantDraggable";robot.type="button";robot.removeAttribute("style");robot.className="";robot.innerHTML='<span class="anrsh-ask-bubble">🤖 اسألني!</span><img src="./assets/anrsh-assistant.svg?v=20261209-4" alt="روبوت ANRSH">';robot.setAttribute("aria-label","افتح ANRSH Robot Multifonction");robot.style.cssText="position:fixed;right:12px;bottom:14px;top:auto;left:auto;z-index:2147483000";old.replaceWith(robot);
 let down=null,moved=false,suppress=false,ox=0,oy=0;
 try{const p=JSON.parse(localStorage.getItem("anrsh_robot_multi_position")||"null");if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)){ox=p.x;oy=p.y;robot.style.left=ox+"px";robot.style.top=oy+"px";robot.style.right="auto";robot.style.bottom="auto";}}catch(_){}
 robot.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;const r=robot.getBoundingClientRect();down={id:e.pointerId,x:e.clientX,y:e.clientY,ox:e.clientX-r.left,oy:e.clientY-r.top};moved=false;try{robot.setPointerCapture(e.pointerId)}catch(_){}});
 robot.addEventListener("pointermove",e=>{if(!down||e.pointerId!==down.id)return;if(Math.abs(e.clientX-down.x)+Math.abs(e.clientY-down.y)>7)moved=true;if(moved){ox=Math.max(3,Math.min(innerWidth-robot.offsetWidth-3,e.clientX-down.ox));oy=Math.max(3,Math.min(innerHeight-robot.offsetHeight-3,e.clientY-down.oy));robot.style.left=ox+"px";robot.style.top=oy+"px";robot.style.right="auto";robot.style.bottom="auto";e.preventDefault();}});
 const finish=e=>{if(!down||e.pointerId!==down.id)return;if(moved){try{localStorage.setItem("anrsh_robot_multi_position",JSON.stringify({x:ox,y:oy}));}catch(_){}suppress=true;setTimeout(()=>suppress=false,450);}down=null;};
 robot.addEventListener("pointerup",finish);robot.addEventListener("pointercancel",finish);
 robot.addEventListener("click",e=>{e.preventDefault();if(suppress){suppress=false;return;}panel.classList.add("open");input.focus({preventScroll:true});});
 }
 const close=$("anrshAssistantClose");if(close){const c=close.cloneNode(true);close.replaceWith(c);c.addEventListener("click",()=>panel.classList.remove("open"));}
 let form=$("anrshAiLiveForm");if(!form){form=document.createElement("form");form.id="anrshAiLiveForm";input.insertAdjacentElement("beforebegin",form);form.append(input);}form.noValidate=true;input.type="text";input.autocomplete="off";input.setAttribute("dir","auto");
 const add=(tag,cls,id)=>{let el=form.querySelector("#"+id);if(!el){el=document.createElement(tag);el.id=id;el.className=cls;form.appendChild(el);}return el;};
 let provider=add("select","anrsh-ai-provider","anrshAiProvider");provider.innerHTML='<option value="auto">AUTO</option><option value="openai">ChatGPT</option><option value="claude">Claude</option><option value="gemini">Gemini</option>';
 let target=add("select","anrsh-ai-target","anrshAiTarget");target.innerHTML='<option value="ar">العربية</option><option value="fr">Français</option><option value="en">English</option>';
 const send=add("button","anrsh-ai-send","anrshAiSend");send.type="submit";
 const web=add("button","anrsh-ai-search","anrshAiWeb");web.type="button";
 const translate=add("button","anrsh-ai-translate","anrshAiTranslate");translate.type="button";
 const read=add("button","anrsh-ai-read","anrshAiRead");read.type="button";
 const stop=add("button","anrsh-ai-stop","anrshAiStop");stop.type="button";
 let note=panel.querySelector(".anrsh-assistant-note");if(!note){note=document.createElement("p");note.className="anrsh-assistant-note";form.insertAdjacentElement("afterend",note);}
 const refresh=()=>{const x=t(),h=panel.querySelector(".anrsh-assistant-head strong");if(h)h.textContent=x.title;input.placeholder=x.placeholder;send.textContent=x.send;web.textContent="🌐 "+x.web;translate.textContent="文 "+x.translate;read.textContent=x.read;stop.textContent=x.stop;note.textContent=x.note;};
 refresh();let busy=false;const history=[];
 async function ask(q){q=String(q||"").trim();if(q.length<2){answer.textContent=t().empty;return;}if(busy)return;busy=true;[send,web,translate].forEach(b=>b.disabled=true);answer.textContent=t().busy;answer.setAttribute("aria-busy","true");const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),45000);
 try{const res=await fetch(API,{method:"POST",mode:"cors",cache:"no-store",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({question:q,language:lang(),provider:provider.value,history:history.slice(-6)}),signal:ac.signal});const data=await res.json();if(!res.ok||!data.ok||!data.answer)throw new Error(data.error||"Request failed");answer.textContent=data.answer+(data.provider?"\n\n— "+({openai:"ChatGPT",claude:"Claude",gemini:"Gemini",cloudflare:"Cloudflare AI"}[data.provider]||data.provider):"");history.push({role:"user",content:q},{role:"assistant",content:data.answer});if(history.length>12)history.splice(0,history.length-12);
 }catch(e){answer.textContent=t().error;}finally{clearTimeout(timer);busy=false;[send,web,translate].forEach(b=>b.disabled=false);answer.removeAttribute("aria-busy");}}
 form.addEventListener("submit",e=>{e.preventDefault();ask(input.value);});
 web.addEventListener("click",()=>{const q=input.value.trim();if(!q){input.focus();answer.textContent=t().empty;return;}window.open("https://www.google.com/search?q="+encodeURIComponent(q),"_blank","noopener,noreferrer");});
 translate.addEventListener("click",()=>{const q=input.value.trim();if(!q){input.focus();answer.textContent=t().empty;return;}const names={ar:"Arabic",fr:"French",en:"English"};ask(t().translated+" "+names[target.value]+":\n\n"+q);});
 input.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();form.requestSubmit();}});
 read.addEventListener("click",()=>{if(!("speechSynthesis"in window)){answer.textContent+="\nSpeech is not supported by this browser.";return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(answer.textContent);u.lang=lang()==="ar"?"ar-DZ":lang()==="fr"?"fr-FR":"en-US";speechSynthesis.speak(u);});
 stop.addEventListener("click",()=>{if("speechSynthesis"in window)speechSynthesis.cancel();});
 panel.querySelectorAll("[data-answer]").forEach(b=>{const n=b.cloneNode(true);b.replaceWith(n);n.addEventListener("click",()=>{input.value=n.textContent.trim();ask(input.value);});});
 document.addEventListener("click",e=>{if(e.target.closest(".langs button,.mast-langs button"))setTimeout(refresh,100);});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
