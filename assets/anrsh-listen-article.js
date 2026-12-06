/* ANRSH PRESSE — on-device article listening, no external service */
(()=> {
 "use strict";
 const labels={
  ar:{listen:"🔊 استمع إلى المقال",stop:"■ إيقاف الاستماع",unsupported:"ميزة القراءة الصوتية غير مدعومة في هذا المتصفح."},
  fr:{listen:"🔊 Écouter l’article",stop:"■ Arrêter l’écoute",unsupported:"La lecture vocale n’est pas prise en charge par ce navigateur."},
  en:{listen:"🔊 Listen to article",stop:"■ Stop listening",unsupported:"Speech playback is not supported by this browser."}
 };
 const language=()=>["ar","fr","en"].includes(document.documentElement.lang)?document.documentElement.lang:"ar";
 const state={running:false,queue:[],index:0,button:null,article:null};
 const getText=()=>{
  const body=document.getElementById("articleHeroBody");
  return (body?.innerText||body?.textContent||"").replace(/\s+/g," ").trim();
 };
 const splitText=(text,max=1800)=>{
  const parts=[];let rest=text;
  while(rest.length>max){
   let cut=Math.max(rest.lastIndexOf(". ",max),rest.lastIndexOf("! ",max),rest.lastIndexOf("? ",max),rest.lastIndexOf("؟ ",max),rest.lastIndexOf("。",max),rest.lastIndexOf("، ",max));
   if(cut<Math.floor(max*.55))cut=max;
   parts.push(rest.slice(0,cut+1).trim());rest=rest.slice(cut+1).trim();
  }
  if(rest)parts.push(rest);
  return parts;
 };
 const stop=()=>{
  if("speechSynthesis" in window)window.speechSynthesis.cancel();
  state.running=false;state.queue=[];state.index=0;
  if(state.button){state.button.textContent=labels[language()].listen;state.button.setAttribute("aria-pressed","false")}
 };
 const speakNext=()=>{
  if(!state.running||state.index>=state.queue.length){stop();return}
  const lang=language();
  const utterance=new SpeechSynthesisUtterance(state.queue[state.index++]);
  utterance.lang=lang==="ar"?"ar-DZ":lang==="fr"?"fr-FR":"en-US";
  utterance.rate=0.94;utterance.pitch=1;
  utterance.onend=()=>{if(state.running)speakNext()};
  utterance.onerror=()=>stop();
  window.speechSynthesis.speak(utterance);
 };
 const attach=()=>{
  const page=document.getElementById("articleReadingPage");
  const tools=page?.querySelector(".anrsh-reader-tools");
  if(!page||!page.classList.contains("show")||!tools)return;
  if(state.article!==page){stop();state.article=page}
  if(tools.querySelector('[data-action="listen"]'))return;
  const button=document.createElement("button");
  button.type="button";button.dataset.action="listen";
  button.textContent=labels[language()].listen;
  button.setAttribute("aria-pressed","false");
  button.addEventListener("click",()=>{
   if(state.running){stop();return}
   if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){button.textContent=labels[language()].unsupported;return}
   const text=getText();
   if(!text)return;
   state.queue=splitText(text);state.index=0;state.running=true;
   button.textContent=labels[language()].stop;button.setAttribute("aria-pressed","true");
   window.speechSynthesis.cancel();speakNext();
  });
  tools.append(button);state.button=button;
 };
 const init=()=>{
  const observer=new MutationObserver(()=>{
   const page=document.getElementById("articleReadingPage");
   if(!page?.classList.contains("show")){if(state.running)stop();state.article=null;return}
   attach();
   if(state.button&&state.running){state.button.textContent=labels[language()].stop}
  });
  observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["class","lang"]});
  attach();
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&state.running)stop()});
  window.addEventListener("pagehide",stop);
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
