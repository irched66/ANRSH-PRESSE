/* ANRSH AI Voice — strict Arabic/French/English speech with gender choices. */
(()=>{"use strict";
 if(window.__ANRSH_AI_VOICE_V2__)return;window.__ANRSH_AI_VOICE_V2__=true;
 const labels={
  ar:{female:"🔊 استمعي بصوت امرأة",male:"🔊 استمع بصوت رجل",stop:"■ إيقاف الصوت",unavailable:"لا يتوفر صوت عربي على هذا الجهاز. يرجى تفعيل/تنزيل صوت العربية في إعدادات الهاتف."},
  fr:{female:"🔊 Voix féminine",male:"🔊 Voix masculine",stop:"■ Arrêter",unavailable:"Aucune voix française n’est installée sur cet appareil. Activez ou téléchargez une voix française dans les paramètres."},
  en:{female:"🔊 Female voice",male:"🔊 Male voice",stop:"■ Stop",unavailable:"No English voice is installed on this device. Enable or download an English voice in device settings."}
 };
 const detect=el=>{
  const s=(el?.innerText||el?.textContent||"").trim();
  if(/[\u0600-\u06FF]/.test(s))return "ar";
  const page=(document.documentElement.lang||"ar").toLowerCase();
  if(page.startsWith("fr"))return "fr";
  if(page.startsWith("en"))return "en";
  return "ar";
 };
 const locale=l=>l==="ar"?"ar-SA":l==="fr"?"fr-FR":"en-US";
 const style=document.createElement("style");
 style.textContent="#anrsh-companion .ac-voice-controls{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}#anrsh-companion .ac-voice-controls button{border:1px solid #f2a34a;border-radius:8px;background:#f28c28;color:#102b42;padding:8px 10px;font-size:12px;font-weight:800}#anrsh-companion .ac-voice-controls button.ac-stop{background:#29465f;color:#fff}#anrsh-companion .ac-voice-controls button:focus-visible{outline:3px solid #fff;outline-offset:2px}#anrsh-companion .ac-voice-controls .ac-status{flex-basis:100%;font-size:12px;color:#ffd09a}";
 document.head.appendChild(style);
 const synth=window.speechSynthesis;if(!synth)return;
 const stop=()=>{try{synth.cancel()}catch(e){}};
 const voices=()=>synth.getVoices?synth.getVoices():[];
 const choose=(l,gender)=>{
  const all=voices(), prefix=l==="ar"?"ar":l==="fr"?"fr":"en";
  const pool=all.filter(v=>(v.lang||"").toLowerCase().startsWith(prefix));
  if(!pool.length)return null;
  const female=/(female|woman|zira|samantha|victoria|karen|moira|tessa|susan|sara|aria|jenny|eva|laila|amira|google.*arabic|arabic.*female|audrey|amelie|denise|hortense|julie|lea|marie)/i;
  const male=/(male|man|david|mark|daniel|alex|fred|jorge|thomas|henri|paul|oliver|aaron|guy|basim|naayf|arabic.*male|google.*français|google.*english.*male)/i;
  const rx=gender==="female"?female:male;
  return pool.find(v=>rx.test(v.name||""))||pool.find(v=>v.default)||pool[0];
 };
 const speak=(answer,gender,controls)=>{
  const text=(answer.innerText||answer.textContent||"").trim();if(!text)return;
  const l=detect(answer),u=new SpeechSynthesisUtterance(text);
  stop();u.lang=locale(l);u.rate=l==="ar"?.82:.9;u.pitch=1;
  // Only use a voice whose language matches the answer; never substitute an unrelated language.
  const v=choose(l,gender);if(v){u.voice=v;u.lang=v.lang}
  u.onend=()=>{controls.textContent="";};
  u.onerror=()=>{controls.textContent=labels[l].unavailable;};
  try{synth.speak(u)}catch(e){controls.textContent=labels[l].unavailable}
 };
 const add=answer=>{
  if(answer.dataset.voiceReady==="2")return;
  answer.dataset.voiceReady="2";
  const l=detect(answer),wrap=document.createElement("div");wrap.className="ac-voice-controls";
  const f=document.createElement("button");f.type="button";f.textContent=labels[l].female;
  const m=document.createElement("button");m.type="button";m.textContent=labels[l].male;
  const s=document.createElement("button");s.type="button";s.className="ac-stop";s.textContent=labels[l].stop;
  const status=document.createElement("span");status.className="ac-status";status.setAttribute("aria-live","polite");
  f.addEventListener("click",()=>speak(answer,"female",status));
  m.addEventListener("click",()=>speak(answer,"male",status));
  s.addEventListener("click",()=>{stop();status.textContent=""});
  wrap.append(f,m,s,status);answer.insertAdjacentElement("afterend",wrap);
 };
 const scan=()=>document.querySelectorAll("#anrsh-companion .ac-answer").forEach(add);
 new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});scan();
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
})();