/* ANRSH PRESSE — live countdown to 2027, Algeria time */
(()=> {
 const root=document.getElementById("anrsh-2027-countdown");
 if(!root||root.dataset.ready==="1")return;
 root.dataset.ready="1";
 const target=new Date("2027-01-01T00:00:00+01:00").getTime();
 const fields={days:root.querySelector("[data-count=days]"),hours:root.querySelector("[data-count=hours]"),minutes:root.querySelector("[data-count=minutes]"),seconds:root.querySelector("[data-count=seconds]")};
 const labels={
  ar:{title:"نستقبل عام 2027 معاً",sub:"العدّ التنازلي الرسمي للمجلة — بتوقيت الجزائر",days:"يوم",hours:"ساعة",minutes:"دقيقة",seconds:"ثانية",live:"العدّ التنازلي مباشر",end:"مرحباً بعام 2027 — عام جديد من الوفاء والتواصل",foot:"اللحظات تصنع المستقبل",zone:"01 جانفي 2027 · 00:00"},
  fr:{title:"En route vers 2027",sub:"Compte à rebours officiel du magazine — heure d’Algérie",days:"Jours",hours:"Heures",minutes:"Minutes",seconds:"Secondes",live:"COMPTE À REBOURS EN DIRECT",end:"Bienvenue en 2027 — une nouvelle année de solidarité",foot:"Chaque instant construit l’avenir",zone:"01 janvier 2027 · 00:00"},
  en:{title:"The countdown to 2027",sub:"The magazine’s official countdown — Algeria time",days:"Days",hours:"Hours",minutes:"Minutes",seconds:"Seconds",live:"LIVE COUNTDOWN",end:"Welcome to 2027 — a new year of connection",foot:"Every moment builds the future",zone:"01 January 2027 · 00:00"}
 };
 function lang(){return labels[document.documentElement.lang]||labels.ar}
 function localize(){
  const l=lang();
  root.querySelector("[data-i18n=title]").textContent=l.title;
  root.querySelector("[data-i18n=sub]").textContent=l.sub;
  root.querySelector("[data-i18n=live]").textContent=l.live;
  root.querySelector("[data-i18n=days]").textContent=l.days;
  root.querySelector("[data-i18n=hours]").textContent=l.hours;
  root.querySelector("[data-i18n=minutes]").textContent=l.minutes;
  root.querySelector("[data-i18n=seconds]").textContent=l.seconds;
  root.querySelector("[data-i18n=foot]").textContent=l.foot;
  root.querySelector("[data-i18n=zone]").textContent=l.zone;
  if(Date.now()>=target)root.querySelector("[data-i18n=end]").textContent=l.end;
 }
 function tick(){
  let left=Math.max(0,target-Date.now());
  const d=Math.floor(left/86400000);left%=86400000;
  const h=Math.floor(left/3600000);left%=3600000;
  const m=Math.floor(left/60000);left%=60000;
  const s=Math.floor(left/1000);
  for(const [k,v] of Object.entries({days:d,hours:h,minutes:m,seconds:s}))fields[k].textContent=String(v).padStart(2,"0");
  if(Date.now()>=target){root.querySelector(".anrsh-2027-grid").hidden=true;root.querySelector("[data-i18n=end]").hidden=false;}
  const elapsed=Math.max(0,Date.now()-new Date("2026-01-01T00:00:00+01:00").getTime());
  const total=target-new Date("2026-01-01T00:00:00+01:00").getTime();
  root.querySelector(".anrsh-2027-progress span").style.width=(Math.min(100,elapsed/total*100)).toFixed(3)+"%";
 }
 localize();tick();setInterval(tick,1000);
 new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();
