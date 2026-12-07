/* ANRSH PRESSE — Gregorian + Hijri date display (Algeria local date) */
(()=> {
  "use strict";
  const start=()=>{
    const top=document.querySelector(".top");
    if(!top || document.getElementById("anrsh-dual-calendar")) return;
    const box=document.createElement("div");
    box.id="anrsh-dual-calendar";
    box.setAttribute("aria-live","off");
    box.style.cssText="display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;padding:6px 12px;border:1px solid #f2a34a88;border-radius:10px;background:#ffffff12;color:#fff;font:700 12px/1.7 Tahoma,Arial,sans-serif";
    const greg=document.createElement("span"); greg.id="anrsh-gregorian-date";
    const hijri=document.createElement("span"); hijri.id="anrsh-hijri-date";
    box.append(greg,hijri); top.appendChild(box);
    const update=()=>{
      const now=new Date();
      const lang=document.documentElement.lang||"ar";
      const locale=lang==="fr"?"fr-DZ":lang==="en"?"en-GB":"ar-DZ";
      const gregText=new Intl.DateTimeFormat(locale,{weekday:"long",year:"numeric",month:"long",day:"numeric",timeZone:"Africa/Algiers"}).format(now);
      let hijriText="";
      try {
        hijriText=new Intl.DateTimeFormat(locale+"-u-ca-islamic",{weekday:"long",year:"numeric",month:"long",day:"numeric",timeZone:"Africa/Algiers"}).format(now);
      } catch(e) {
        hijriText=new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura",{year:"numeric",month:"long",day:"numeric",timeZone:"Africa/Algiers"}).format(now);
      }
      const labels=lang==="fr"?["Grégorien","Hégirien"]:lang==="en"?["Gregorian","Hijri"]:["الميلادي","الهجري"];
      greg.textContent=labels[0]+": "+gregText;
      hijri.textContent=labels[1]+": "+hijriText;
    };
    update();
    setInterval(update,60000);
    new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start,{once:true}); else start();
})();
