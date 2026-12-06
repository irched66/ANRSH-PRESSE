/* ANRSH PRESSE — religious & national occasions calendar
   Standalone enhancement: no database, API, or ANRSH DIGITAL changes. */
(()=> {
 "use strict";
 const ID="anrsh-occasions";
 if(document.getElementById(ID))return;
 const copy={
  ar:{nav:"المناسبات",title:"المناسبات الدينية والوطنية",sub:"محطات تجمعنا على المحبة والتضامن والوفاء",next:"المناسبة القادمة",left:"الوقت المتبقي",days:"يوم",hours:"ساعة",minutes:"دقيقة",seconds:"ثانية",upcoming:"قريباً",passed:"حلّت المناسبة",estimate:"موعد هجري تقديري، ويُعتمد التاريخ الرسمي بعد إعلان رؤية الهلال في الجزائر.",fixed:"موعد ثابت",estimated:"موعد تقديري",source:"تُحدَّث التواريخ التقديرية وفق الإعلانات الرسمية.",ramadan:"رمضان مبارك، أعاده الله علينا وعليكم بالخير واليُمن والبركات.",none:"لا توجد مناسبات قادمة في القائمة حالياً."},
  fr:{nav:"Événements",title:"Fêtes religieuses et nationales",sub:"Des rendez-vous de solidarité, de fraternité et de fidélité",next:"Prochain événement",left:"Temps restant",days:"Jours",hours:"Heures",minutes:"Minutes",seconds:"Secondes",upcoming:"À venir",passed:"L’événement a commencé",estimate:"Date hégirienne prévisionnelle ; la date officielle sera confirmée après l’observation du croissant en Algérie.",fixed:"Date fixe",estimated:"Date estimée",source:"Les dates prévisionnelles seront actualisées selon les annonces officielles.",ramadan:"Ramadan Moubarak. Que ce mois vous apporte paix, santé et bénédictions.",none:"Aucun événement à venir dans la liste pour le moment."},
  en:{nav:"Occasions",title:"Religious & National Occasions",sub:"Moments of solidarity, fraternity and shared heritage",next:"Next occasion",left:"Time remaining",days:"Days",hours:"Hours",minutes:"Minutes",seconds:"Seconds",upcoming:"Coming soon",passed:"The occasion has begun",estimate:"Hijri date is provisional; the official date will be confirmed after the crescent sighting in Algeria.",fixed:"Fixed date",estimated:"Estimated date",source:"Provisional dates will be updated following official announcements.",ramadan:"Ramadan Mubarak. May this month bring peace, health and blessings.",none:"There are no upcoming occasions in the list at this time."}
 };
 const events=[
  {date:"2027-01-01",type:"fixed",ar:"رأس السنة الميلادية",fr:"Nouvel An",en:"New Year"},
  {date:"2027-01-05",type:"estimated",ar:"ليلة الإسراء والمعراج",fr:"Al-Isra wal-Miraj",en:"Isra and Mi'raj"},
  {date:"2027-01-12",type:"fixed",ar:"يناير – رأس السنة الأمازيغية",fr:"Yennayer – Nouvel An amazigh",en:"Yennayer – Amazigh New Year"},
  {date:"2027-01-23",type:"estimated",ar:"ليلة النصف من شعبان",fr:"Mi-Chaabane",en:"Mid-Sha'ban"},
  {date:"2027-02-08",type:"estimated",ramadan:true,ar:"بداية شهر رمضان المبارك 1448 هـ",fr:"Début du mois de Ramadan 1448 H",en:"First day of Ramadan 1448 AH"},
  {date:"2027-03-06",type:"estimated",ar:"ليلة القدر – الموعد التقديري",fr:"Laylat al-Qadr – date estimée",en:"Laylat al-Qadr – estimated date"},
  {date:"2027-03-09",type:"estimated",ar:"عيد الفطر المبارك – 9 إلى 10 مارس",fr:"Aïd el-Fitr – du 9 au 10 mars",en:"Eid al-Fitr – 9 to 10 March"},
  {date:"2027-05-01",type:"fixed",ar:"عيد العمال",fr:"Fête du Travail",en:"Labour Day"},
  {date:"2027-05-15",type:"estimated",ar:"يوم عرفة",fr:"Jour d'Arafat",en:"Day of Arafah"},
  {date:"2027-05-16",type:"estimated",ar:"عيد الأضحى المبارك – 16 إلى 17 ماي",fr:"Aïd al-Adha – du 16 au 17 mai",en:"Eid al-Adha – 16 to 17 May"},
  {date:"2027-06-06",type:"estimated",ar:"رأس السنة الهجرية 1449 هـ",fr:"Nouvel An de l’Hégire 1449",en:"Islamic New Year 1449 AH"},
  {date:"2027-06-15",type:"estimated",ar:"يوم عاشوراء",fr:"Achoura",en:"Ashura"},
  {date:"2027-07-05",type:"fixed",ar:"عيد الاستقلال والشباب",fr:"Fête de l’Indépendance et de la Jeunesse",en:"Independence and Youth Day"},
  {date:"2027-08-14",type:"estimated",ar:"المولد النبوي الشريف",fr:"Mawlid Ennabaoui",en:"The Prophet’s Birthday"},
  {date:"2027-11-01",type:"fixed",ar:"ذكرى اندلاع الثورة التحريرية",fr:"Anniversaire du déclenchement de la Révolution",en:"Anniversary of the Revolution"}
 ];
 const locale=()=>["ar","fr","en"].includes(document.documentElement.lang)?document.documentElement.lang:"ar";
 const dateOf=e=>new Date(e.date+"T00:00:00+01:00");
 const root=document.createElement("section");root.id=ID;root.className="section anrsh-occasions";
 root.setAttribute("aria-labelledby","anrsh-occasions-title");
 root.innerHTML='<div class="head"><div><h2 id="anrsh-occasions-title"></h2><small class="oc-sub"></small></div><span class="oc-crescent" aria-hidden="true">☪</span></div><div class="oc-feature"><div class="oc-feature-top"><span class="oc-kicker"></span><span class="oc-badge"></span></div><h3 class="oc-next-name"></h3><p class="oc-next-date"></p><div class="oc-count-label"></div><div class="oc-count" role="timer" aria-live="off"><div><b data-unit="days">--</b><span data-label="days"></span></div><div><b data-unit="hours">--</b><span data-label="hours"></span></div><div><b data-unit="minutes">--</b><span data-label="minutes"></span></div><div><b data-unit="seconds">--</b><span data-label="seconds"></span></div></div><p class="oc-ramadan-note" hidden></p></div><div class="oc-grid" aria-label="Occasions list"></div><p class="oc-foot"></p>';
 const news=document.getElementById("news");if(news)news.before(root);else document.body.append(root);
 const nav=document.querySelector(".navin");
 if(nav&&!nav.querySelector('a[href="#anrsh-occasions"]')){const a=document.createElement("a");a.href="#anrsh-occasions";a.dataset.ocNav="1";nav.append(a);}
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function formatDate(e,l){return new Intl.DateTimeFormat(l==="ar"?"ar-DZ":l==="fr"?"fr-FR":"en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"Africa/Algiers"}).format(dateOf(e));}
 function render(){
  const l=locale(),w=copy[l],now=Date.now(),upcoming=events.filter(e=>dateOf(e).getTime()+86400000>now);
  root.querySelector("#anrsh-occasions-title").textContent=w.title;
  root.querySelector(".oc-sub").textContent=w.sub;
  const link=nav?.querySelector('[data-oc-nav]');if(link)link.textContent=w.nav;
  root.querySelector(".oc-foot").textContent=w.source;
  const next=upcoming[0],feature=root.querySelector(".oc-feature");
  if(next){
   feature.hidden=false;
   root.querySelector(".oc-kicker").textContent=w.next;
   root.querySelector(".oc-badge").textContent=next.type==="fixed"?w.fixed:w.estimated;
   root.querySelector(".oc-next-name").textContent=next[l];
   root.querySelector(".oc-next-date").textContent=formatDate(next,l);
   root.querySelector(".oc-count-label").textContent=w.left;
   root.querySelector(".oc-ramadan-note").hidden=!next.ramadan;
   root.querySelector(".oc-ramadan-note").textContent=w.ramadan;
   const remaining=Math.max(0,dateOf(next).getTime()-now);
   const vals={days:Math.floor(remaining/86400000),hours:Math.floor(remaining%86400000/3600000),minutes:Math.floor(remaining%3600000/60000),seconds:Math.floor(remaining%60000/1000)};
   for(const [k,v] of Object.entries(vals)){root.querySelector('[data-unit="'+k+'"]').textContent=String(v).padStart(2,"0");root.querySelector('[data-label="'+k+'"]').textContent=w[k];}
  }else{feature.hidden=true;root.querySelector(".oc-grid").innerHTML='<p class="oc-empty">'+w.none+'</p>';}
  root.querySelector(".oc-grid").innerHTML=upcoming.map(e=>'<article class="oc-card'+(e.ramadan?' oc-ramadan':'')+'"><div class="oc-card-symbol" aria-hidden="true">'+(e.ramadan?"🌙":e.type==="fixed"?"🇩🇿":"☪")+'</div><div class="oc-card-content"><h3>'+esc(e[l])+'</h3><time datetime="'+e.date+'">'+esc(formatDate(e,l))+'</time><span class="oc-type">'+(e.type==="fixed"?w.fixed:w.estimated)+'</span></div></article>').join("");
 }
 render();
 const tick=()=>{const l=locale(),w=copy[l],now=Date.now(),next=events.find(e=>dateOf(e).getTime()+86400000>now);if(!next){render();return;}const remaining=Math.max(0,dateOf(next).getTime()-now);const vals={days:Math.floor(remaining/86400000),hours:Math.floor(remaining%86400000/3600000),minutes:Math.floor(remaining%3600000/60000),seconds:Math.floor(remaining%60000/1000)};for(const [k,v] of Object.entries(vals)){const el=root.querySelector('[data-unit="'+k+'"]');if(el)el.textContent=String(v).padStart(2,"0");}if(dateOf(next).getTime()+86400000<=now)render();};
 window.setInterval(tick,1000);
 new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();
