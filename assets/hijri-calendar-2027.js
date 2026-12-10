/* ANRSH MAGAZINE — dual Gregorian/Hijri calendar 2027 */
(()=> {
  if (document.getElementById('anrsh-hijri-calendar')) return;
  const root=document.createElement('section');
  root.id='anrsh-hijri-calendar';
  root.setAttribute('aria-label','التقويم الميلادي والهجري');
  root.innerHTML=`
    <div class="ahc-head">
      <div><span class="ahc-kicker">ANRSH MAGAZINE · 2027</span><h2 data-ar="تقويم ANRSH · أيامنا ومناسباتنا" data-fr="Calendrier ANRSH · Nos jours et événements" data-en="ANRSH Calendar · Our Days & Occasions">تقويم ANRSH · أيامنا ومناسباتنا</h2></div>
      <span class="ahc-moon" aria-hidden="true">☾</span>
    </div>
    <div class="ahc-today">
      <div><small data-ar="التاريخ الميلادي اليوم" data-fr="Date grégorienne" data-en="Gregorian date today">التاريخ الميلادي اليوم</small><strong id="ahc-greg">—</strong></div>
      <div><small data-ar="الموافق هجرياً" data-fr="Date hégirienne" data-en="Hijri date">الموافق هجرياً</small><strong id="ahc-hijri">—</strong></div>
    </div>
    <div class="ahc-greeting">
      <strong data-ar="🌙 تهنئة شهر رجب المبارك" data-fr="🌙 Vœux pour le mois béni de Rajab" data-en="🌙 Blessings for the month of Rajab">🌙 تهنئة شهر رجب المبارك</strong>
      <p data-ar="تتقدم الجمعية الوطنية لمتقاعدي سوناطراك، المكتب الوطني، بأطيب التهاني إلى كافة المتقاعدين والمتقاعدات والأرامل وذوي الحقوق وعائلاتهم، سائلين الله أن يجعله شهر خير ورحمة وبركة، وأن يبلغنا رمضان ونحن في أحسن حال." data-fr="L’Association nationale des retraités de Sonatrach adresse ses meilleurs vœux aux retraités, retraitées, veuves, ayants droit et à leurs familles. Que ce mois soit porteur de bien, de miséricorde et de bénédictions." data-en="The National Association of Sonatrach Retirees extends its warm wishes to all retirees, widows, beneficiaries and their families. May this month bring goodness, mercy and blessings.">تتقدم الجمعية الوطنية لمتقاعدي سوناطراك، المكتب الوطني، بأطيب التهاني إلى كافة المتقاعدين والمتقاعدات والأرامل وذوي الحقوق وعائلاتهم، سائلين الله أن يجعله شهر خير ورحمة وبركة، وأن يبلغنا رمضان ونحن في أحسن حال.</p>
    </div>
    <div class="ahc-calendar">
      <div class="ahc-monthbar"><button type="button" id="ahc-prev" aria-label="الشهر السابق">‹</button><h3 id="ahc-month">جانفي 2027</h3><button type="button" id="ahc-next" aria-label="الشهر التالي">›</button></div>
      <div class="ahc-grid" id="ahc-grid"></div>
    </div>
    <p class="ahc-note" data-ar="التاريخ الهجري محسوب تقويمياً وفق أم القرى، وقد يتقدم أو يتأخر يوماً بحسب ثبوت الهلال والإعلان الرسمي في الجزائر." data-fr="La date hégirienne est calculée selon le calendrier Umm al-Qura ; elle peut varier d’un jour selon l’observation du croissant et l’annonce officielle en Algérie." data-en="Hijri dates use the Umm al-Qura calculation and may differ by one day depending on local moon sighting and Algeria’s official announcement.">التاريخ الهجري محسوب تقويمياً وفق أم القرى، وقد يتقدم أو يتأخر يوماً بحسب ثبوت الهلال والإعلان الرسمي في الجزائر.</p>
  `;
  const style=document.createElement('style');
  style.textContent=`
  #anrsh-hijri-calendar{direction:rtl;margin:18px 5% 26px;padding:clamp(16px,3vw,26px);border:1px solid #d6bd83;border-radius:20px;background:linear-gradient(135deg,#102c32,#173e43 60%,#102b36);color:#fff;box-shadow:0 12px 30px #102b3620;font-family:Tahoma,Arial,sans-serif}
  #anrsh-hijri-calendar *{box-sizing:border-box}
  #anrsh-hijri-calendar .ahc-head{display:flex;justify-content:space-between;align-items:center;gap:12px}
  #anrsh-hijri-calendar .ahc-kicker{font-size:11px;letter-spacing:2px;color:#e7ca87;font-weight:800}
  #anrsh-hijri-calendar h2{font-size:clamp(20px,3vw,28px);margin:7px 0 16px;color:#fff}
  #anrsh-hijri-calendar .ahc-moon{font-size:48px;color:#e6c77e}
  #anrsh-hijri-calendar .ahc-today{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  #anrsh-hijri-calendar .ahc-today>div{padding:13px;border:1px solid #ffffff30;border-radius:13px;background:#ffffff12;min-width:0}
  #anrsh-hijri-calendar small{display:block;color:#e9d9b1;font-size:12px;margin-bottom:6px}
  #anrsh-hijri-calendar .ahc-today strong{font-size:clamp(15px,2vw,19px);line-height:1.6;color:#fff}
  #anrsh-hijri-calendar .ahc-greeting{margin:13px 0;padding:14px 16px;border-right:3px solid #e4c27b;background:#ffffff0d;border-radius:10px}
  #anrsh-hijri-calendar .ahc-greeting strong{color:#f2d99d}
  #anrsh-hijri-calendar .ahc-greeting p{line-height:1.9;margin:7px 0 0;font-size:14px}
  #anrsh-hijri-calendar .ahc-calendar{background:#fff;color:#18343a;border-radius:14px;padding:12px}
  #anrsh-hijri-calendar .ahc-monthbar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
  #anrsh-hijri-calendar .ahc-monthbar h3{margin:0;font-size:17px;color:#173c40}
  #anrsh-hijri-calendar .ahc-monthbar button{border:0;border-radius:9px;width:38px;height:36px;background:#173c40;color:#fff;font-size:25px;cursor:pointer}
  #anrsh-hijri-calendar .ahc-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}
  #anrsh-hijri-calendar .ahc-dayname{text-align:center;color:#8b6b2d;font-size:11px;font-weight:800;padding:5px 0}
  #anrsh-hijri-calendar .ahc-day{min-height:55px;border:1px solid #e8e2d5;border-radius:8px;padding:5px 2px;text-align:center;background:#fbfaf6}
  #anrsh-hijri-calendar .ahc-day b{display:block;font-size:15px;color:#173c40}
  #anrsh-hijri-calendar .ahc-day span{display:block;font-size:11px;color:#96733a;margin-top:5px}
  #anrsh-hijri-calendar .ahc-day.today{background:#f3e8c9;border:2px solid #bd954b}
  #anrsh-hijri-calendar .ahc-day.empty{background:transparent;border:0}
  #anrsh-hijri-calendar .ahc-note{font-size:11px;line-height:1.8;color:#e4dfd1;margin:12px 2px 0}
  @media(max-width:520px){#anrsh-hijri-calendar{margin:14px 3%;padding:13px;border-radius:15px}#anrsh-hijri-calendar .ahc-day{min-height:48px}#anrsh-hijri-calendar .ahc-day b{font-size:14px}#anrsh-hijri-calendar .ahc-day span{font-size:10px}#anrsh-hijri-calendar .ahc-grid{gap:3px}}
  `;
  document.head.appendChild(style);
  const utility=document.querySelector('.utilitybar');
  if(utility&&utility.parentNode)utility.insertAdjacentElement('afterend',root);else document.body.prepend(root);
  const hijriFmt=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Algiers'});
  const gregFmt=new Intl.DateTimeFormat('ar-DZ',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Algiers'});
  const digitMap={'٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9','۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9'};\n  const toLatinDigits=s=>String(s).replace(/[٠-٩۰-۹]/g,ch=>digitMap[ch]||ch);
  const partsHijri=d=>toLatinDigits(hijriFmt.format(d));
  const today=new Date();
  const hijriMonth=Number(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{month:'numeric',timeZone:'Africa/Algiers'}).format(today));
  if(hijriMonth!==7){
    const gh=root.querySelector('.ahc-greeting strong'),gp=root.querySelector('.ahc-greeting p');
    gh.setAttribute('data-ar','🌙 مناسباتنا وأيامنا');gh.setAttribute('data-fr','🌙 Nos jours et nos occasions');gh.setAttribute('data-en','🌙 Our Days & Occasions');
    gp.setAttribute('data-ar','ترافقكم ANRSH MAGAZINE على مدار السنة، بالتاريخين الميلادي والهجري، وبالتذكير بالمناسبات والأيام المباركة. نسأل الله لكم دوام الصحة والعافية والطمأنينة.');gp.setAttribute('data-fr','ANRSH MAGAZINE vous accompagne toute l’année avec les dates grégoriennes et hégiriennes et les principales occasions. Nous vous souhaitons santé, sérénité et bien-être.');gp.setAttribute('data-en','ANRSH MAGAZINE accompanies you throughout the year with Gregorian and Hijri dates and important occasions. Wishing you health, peace and well-being.');
  }
  document.getElementById('ahc-greg').textContent=gregFmt.format(today);
  document.getElementById('ahc-hijri').textContent=partsHijri(today);
  const monthNames=['جانفي','فيفري','مارس','أفريل','ماي','جوان','جويلية','أوت','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const days=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  let shownMonth=0;
  const grid=document.getElementById('ahc-grid');
  function render(){
    const year=2027,first=new Date(Date.UTC(year,shownMonth,1)),count=new Date(Date.UTC(year,shownMonth+1,0)).getUTCDate();
    const hijriMonthFmt=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn',{month:'long',year:'numeric',timeZone:'UTC'});
    const firstHijri=toLatinDigits(hijriMonthFmt.format(first));
    const lastHijri=toLatinDigits(hijriMonthFmt.format(new Date(Date.UTC(year,shownMonth,count,12))));
    document.getElementById('ahc-month').textContent=monthNames[shownMonth]+' 2027 · '+(firstHijri===lastHijri?firstHijri:firstHijri+' / '+lastHijri)+' هـ';
    grid.innerHTML='';
    days.forEach(d=>{const el=document.createElement('div');el.className='ahc-dayname';el.textContent=d;grid.appendChild(el)});
    for(let i=0;i<first.getUTCDay();i++){const el=document.createElement('div');el.className='ahc-day empty';grid.appendChild(el)}
    for(let day=1;day<=count;day++){
      const date=new Date(Date.UTC(year,shownMonth,day,12));
      const h=toLatinDigits(new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',timeZone:'UTC'}).format(date));
      const el=document.createElement('div');el.className='ahc-day';
      if(today.getFullYear()===year&&today.getMonth()===shownMonth&&today.getDate()===day)el.classList.add('today');
      const g=document.createElement('b');g.textContent=day;
      const hs=document.createElement('span');hs.textContent=h;
      el.append(g,hs);grid.appendChild(el);
    }
  }
  document.getElementById('ahc-prev').addEventListener('click',()=>{shownMonth=(shownMonth+11)%12;render()});
  document.getElementById('ahc-next').addEventListener('click',()=>{shownMonth=(shownMonth+1)%12;render()});
  render();
  function translate(){const l=document.documentElement.lang||'ar';root.querySelectorAll('[data-ar][data-fr][data-en]').forEach(el=>{const v=el.getAttribute('data-'+l);if(v){if(el.tagName==='INPUT')el.placeholder=v;else el.textContent=v}});root.style.direction=l==='ar'?'rtl':'ltr';}
  new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>setTimeout(translate,0)));
  translate();
})();