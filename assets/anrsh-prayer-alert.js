/* ANRSH prayer-time flashing reminder and optional browser notification */
(()=>{"use strict";
const root=document.getElementById("anrsh-prayer");if(!root||root.dataset.alertReady==="1")return;root.dataset.alertReady="1";
const words={
 ar:{now:"حان الآن وقت صلاة",city:"في",accept:"تقبّل الله صلاتكم وطاعتكم 🤲",enable:"تفعيل إشعارات الصلاة",enabled:"إشعارات الصلاة مفعّلة",close:"إغلاق"},
 fr:{now:"C’est l’heure de la prière",city:"à",accept:"Qu’Allah agrée vos prières 🤲",enable:"Activer les notifications",enabled:"Notifications activées",close:"Fermer"},
 en:{now:"It is time for",city:"in",accept:"May Allah accept your prayers 🤲",enable:"Enable prayer notifications",enabled:"Notifications enabled",close:"Close"}
};
const names={Fajr:{ar:"الفجر",fr:"Fajr",en:"Fajr"},Dhuhr:{ar:"الظهر",fr:"Dohr",en:"Dhuhr"},Asr:{ar:"العصر",fr:"Asr",en:"Asr"},Maghrib:{ar:"المغرب",fr:"Maghrib",en:"Maghrib"},Isha:{ar:"العشاء",fr:"Icha",en:"Isha"}};
const lang=()=>words[document.documentElement.lang]||words.ar;
const style=document.createElement("style");style.textContent=`
#anrsh-prayer-alert{position:fixed;left:50%;bottom:118px;transform:translate(-50%,18px);z-index:2147482500;width:min(520px,calc(100vw - 22px));display:flex;align-items:center;gap:12px;padding:14px 15px;border:2px solid #f2a34a;border-radius:16px;background:linear-gradient(135deg,#123c30,#17324d);color:#fff;box-shadow:0 12px 35px #0006;opacity:0;visibility:hidden;transition:opacity .25s,transform .25s;font-family:Tahoma,Arial,sans-serif;direction:rtl}
#anrsh-prayer-alert.show{opacity:1;visibility:visible;transform:translate(-50%,0);animation:anrshPrayerFlash 1s ease-in-out 5}
#anrsh-prayer-alert .icon{font-size:34px;flex:none}#anrsh-prayer-alert .body{display:flex;flex-direction:column;gap:3px;min-width:0}#anrsh-prayer-alert strong{font-size:17px;color:#ffe0a4}#anrsh-prayer-alert span{font-size:12px}#anrsh-prayer-alert b{font-size:13px;color:#d9eddf}
#anrsh-prayer-alert button{margin-inline-start:auto;flex:none;border:0;border-radius:50%;width:30px;height:30px;background:#ffffff20;color:#fff;font-size:20px;padding:0}
#anrsh-prayer-notify{margin:10px 0 0;border:1px solid #f2a34a;border-radius:9px;background:#17324d;color:#fff;padding:8px 12px;font:700 12px Tahoma,Arial,sans-serif;cursor:pointer}
@keyframes anrshPrayerFlash{0%,100%{box-shadow:0 12px 35px #0006;border-color:#f2a34a}50%{box-shadow:0 0 0 5px #f2a34a66,0 0 25px 10px #f2a34aaa;border-color:#fff0b3}}
@media(max-width:600px){#anrsh-prayer-alert{bottom:108px}#anrsh-prayer-alert strong{font-size:15px}}
@media(prefers-reduced-motion:reduce){#anrsh-prayer-alert.show{animation:none}}
`;document.head.appendChild(style);
const box=root.querySelector(".box");if(box&&!document.getElementById("anrsh-prayer-notify")){const b=document.createElement("button");b.id="anrsh-prayer-notify";b.type="button";b.textContent="🔔 "+lang().enable;b.addEventListener("click",async()=>{if(!("Notification"in window)){b.textContent=lang().enable;return}try{const p=await Notification.requestPermission();b.textContent=p==="granted"?"🔔 "+lang().enabled:"🔔 "+lang().enable}catch(e){}});box.appendChild(b)}
const date=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Algiers",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const time=()=>new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Algiers",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date());
let lastMinute="";
function notify(prayer,city){let el=document.getElementById("anrsh-prayer-alert");if(!el){el=document.createElement("div");el.id="anrsh-prayer-alert";el.setAttribute("role","alert");el.setAttribute("aria-live","assertive");document.body.appendChild(el)}
const w=lang(),name=names[prayer]?.[document.documentElement.lang]||names[prayer]?.ar||prayer;
el.innerHTML='<div class="icon">🕌</div><div class="body"><strong>'+w.now+' '+name+'</strong><span>'+w.city+' '+city+'</span><b>'+w.accept+'</b></div><button type="button" aria-label="'+w.close+'">×</button>';
el.classList.add("show");el.querySelector("button").onclick=()=>el.classList.remove("show");
if("Notification"in window&&Notification.permission==="granted"){try{new Notification(w.now+" "+name,{body:city+" — "+w.accept,icon:"./assets/anrsh-logo.svg",tag:"anrsh-prayer-"+date()+"-"+prayer})}catch(e){}}
setTimeout(()=>el.classList.remove("show"),30000);
}
function check(){const now=time(),stamp=date()+" "+now;if(stamp===lastMinute)return;lastMinute=stamp;
const city=(document.getElementById("pt-city")?.textContent||"قسنطينة").trim();
for(const p of ["Fajr","Dhuhr","Asr","Maghrib","Isha"]){const item=root.querySelector('.time[data-key="'+p+'"] strong');if(!item)continue;const v=(item.textContent||"").trim().match(/\d{1,2}:\d{2}/)?.[0];if(v!==now)continue;
const key="anrsh-prayer-reminder-"+date()+"-"+p;try{if(localStorage.getItem(key))return;localStorage.setItem(key,"1")}catch(e){}notify(p,city);break}
}
check();setInterval(check,12000);
new MutationObserver(()=>{const b=document.getElementById("anrsh-prayer-notify");if(b)b.textContent="🔔 "+(("Notification"in window&&Notification.permission==="granted")?lang().enabled:lang().enable)}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();