/* ANRSH AI Voice — browser-native speech, female/male voice choices. */
(()=>{"use strict";
 if(window.__ANRSH_AI_VOICE__)return;window.__ANRSH_AI_VOICE__=true;
 const lang=()=>{const x=(document.documentElement.lang||"ar").toLowerCase();return x.startsWith("fr")?"fr":x.startsWith("en")?"en":"ar"};
 const labels={ar:{female:"🔊 استمعي بصوت امرأة",male:"🔊 استمع بصوت رجل",stop:"■ إيقاف الصوت",unavailable:"الصوت غير متاح في هذا المتصفح أو الجهاز.",loading:"جارٍ تجهيز الصوت…"},fr:{female:"🔊 Voix féminine",male:"🔊 Voix masculine",stop:"■ Arrêter",unavailable:"La synthèse vocale n’est pas disponible sur cet appareil.",loading:"Préparation de la voix…"},en:{female:"🔊 Female voice",male:"🔊 Male voice",stop:"■ Stop voice",unavailable:"Speech is not available on this device.",loading:"Preparing voice…"}};
 const t=k=>labels[lang()][k]||labels.ar[k];
 const style=document.createElement("style");style.textContent="#anrsh-companion .ac-voice-controls{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}#anrsh-companion .ac-voice-controls button{border:1px solid #f2a34a;border-radius:8px;background:#f28c28;color:#102b42;padding:8px 10px;font-size:12px;font-weight:800}#anrsh-companion .ac-voice-controls button.ac-stop{background:#29465f;color:#fff}#anrsh-companion .ac-voice-controls button:focus-visible{outline:3px solid #fff;outline-offset:2px}";document.head.appendChild(style);
 const synth=window.speechSynthesis;
 if(!synth)return;
 const stop=()=>{try{synth.cancel()}catch(e){}};
 const voices=()=>synth.getVoices?synth.getVoices():[];
 const voiceFor=(gender)=>{
   const l=lang(), all=voices();
   const langMatch=v=>{const z=(v.lang||"").toLowerCase();return l==="ar"?z.startsWith("ar"):l==="fr"?z.startsWith("fr"):z.startsWith("en")};
   const local=all.filter(langMatch);
   const pool=local.length?local:all;
   const female=/(female|woman|zira|samantha|victoria|karen|moira|tessa|susan|sara|aria|jenny|eva|laila|amira|maged|google العربية|arabic female)/i;
   const male=/(male|man|david|mark|daniel|alex|fred|jorge|thomas|henri|paul|oliver|aaron|guy|basim|naayf|arabic male)/i;
   const pattern=gender==="female"?female:male;
   return pool.find(v=>v.gender&&String(v.gender).toLowerCase()===gender)||
          pool.find(v=>pattern.test(v.name||""))||
          pool.find(v=>v.default)||pool[0]||null;
 };
 const speak=(text,gender,controls)=>{
   const clean=String(text||"").trim();if(!clean)return;
   if(!("speechSynthesis"in window)||!("SpeechSynthesisUtterance"in window)){controls.dataset.status=t("unavailable");return}
   stop();controls.dataset.status=t("loading");
   const u=new SpeechSynthesisUtterance(clean);u.lang=lang()==="ar"?"ar-SA":lang()==="fr"?"fr-FR":"en-US";u.rate=.94;u.pitch=gender==="female"?1.08:.88;
   const v=voiceFor(gender);if(v){u.voice=v;u.lang=v.lang||u.lang}
   u.onend=()=>{controls.dataset.status=""};u.onerror=()=>{controls.dataset.status=t("unavailable")};
   try{synth.speak(u);controls.dataset.status=""}catch(e){controls.dataset.status=t("unavailable")}
 };
 const add=answer=>{
   if(answer.dataset.voiceReady==="1")return;
   answer.dataset.voiceReady="1";
   const wrap=document.createElement("div");wrap.className="ac-voice-controls";
   const f=document.createElement("button");f.type="button";f.textContent=t("female");f.setAttribute("aria-label",t("female"));
   const m=document.createElement("button");m.type="button";m.textContent=t("male");m.setAttribute("aria-label",t("male"));
   const s=document.createElement("button");s.type="button";s.className="ac-stop";s.textContent=t("stop");
   const status=document.createElement("span");status.className="ac-status";status.setAttribute("aria-live","polite");
   f.addEventListener("click",()=>speak(answer.textContent,"female",status));
   m.addEventListener("click",()=>speak(answer.textContent,"male",status));
   s.addEventListener("click",()=>{stop();status.textContent=""});
   wrap.append(f,m,s,status);answer.insertAdjacentElement("afterend",wrap);
 };
 const scan=()=>document.querySelectorAll("#anrsh-companion .ac-answer").forEach(add);
 const observer=new MutationObserver(scan);observer.observe(document.documentElement,{childList:true,subtree:true});scan();
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
})();