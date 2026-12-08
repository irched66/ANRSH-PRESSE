(()=>{"use strict";
const API="https://anrsh-presse-api.irched2521.workers.dev";
const localPhotos=[
 ["./assets/FB_IMG_1796731508918.jpg","مشاهد من الجزائر","Vues d’Algérie","Scenes of Algeria"],
 ["./assets/Gemini_Generated_Image_u5wea4u5wea4u5we.jpeg","جمال الطبيعة الجزائرية","Beauté de la nature algérienne","Algerian natural beauty"],
 ["./assets/images%20(18).jpeg","ذاكرة المدن الجزائرية","Mémoire des villes algériennes","Memories of Algerian cities"],
 ["https://www.premier-ministre.gov.dz/storage/items/spm_gallery_699dcdde40419.jpeg","من تاريخ سوناطراك ومسيرة الطاقة الجزائرية","Histoire de SONATRACH et de l’énergie en Algérie","SONATRACH and Algeria’s energy history"],
 ["https://imagesdefense.gouv.fr/media/catalog/product/cache/cd2692fc7d9ab1675277705532ebbce4/5/9/5996127_1_1.jpg","24 فبراير 1971 – محطة من تاريخ الجزائر","24 février 1971 – une date de l’histoire algérienne","24 February 1971 – a milestone in Algerian history"],
];
const words={
 ar:{folder:"📁 بلادي الجزائر",sub:"أرض التاريخ والجمال",open:"فتح الألبوم",close:"إغلاق الألبوم",count:"صورة",loading:"جارٍ جمع صور المجلة…",empty:"لا توجد صور متاحة حالياً",photo:"صورة من المجلة",closeView:"إغلاق ✕",prev:"السابق",next:"التالي"},
 fr:{folder:"📁 Mon pays, l’Algérie",sub:"Terre d’histoire et de beauté",open:"Ouvrir l’album",close:"Fermer l’album",count:"photo(s)",loading:"Chargement des photos…",empty:"Aucune photo disponible",photo:"Photo du magazine",closeView:"Fermer ✕",prev:"Précédent",next:"Suivant"},
 en:{folder:"📁 My country, Algeria",sub:"A land of history and beauty",open:"Open album",close:"Close album",count:"photo(s)",loading:"Collecting magazine photos…",empty:"No photos available",photo:"Magazine photo",closeView:"Close ✕",prev:"Previous",next:"Next"}
};
const lang=()=>words[(document.documentElement.lang||"ar").slice(0,2)]||words.ar;
function boot(){
 const section=document.getElementById("anrsh-69-wilayas")||document.getElementById("photo-gallery"),strip=section&&section.querySelector(".anrsh-history-strip"),grid=strip&&strip.querySelector(".anrsh-history-strip-photos");
 if(!section||!strip||!grid||grid.dataset.allAlbum==="1")return;grid.dataset.allAlbum="1";
 // Bring the Algeria heritage album directly beneath the magazine masthead.
 const mast=document.querySelector(".mast");if(mast&&section!==mast.nextElementSibling)mast.insertAdjacentElement("afterend",section);
 section.classList.add("gallery-visible");section.hidden=false;section.style.display="block";
 const title=strip.querySelector(".anrsh-history-strip-title");if(title)title.innerHTML='🇩🇿 <span data-album-folder></span> <small data-album-sub></small>';
 // Cinematic slideshow: one album photo every 60 seconds, with manual controls.
 const cinema=document.createElement("section");cinema.className="anrsh-algeria-cinema";cinema.setAttribute("aria-label","عرض سينمائي لصور الجزائر");
 const cinemaImg=document.createElement("img");cinemaImg.className="anrsh-cinema-image";cinemaImg.alt="بلادي الجزائر – أرض التاريخ والجمال";
 const cinemaShade=document.createElement("div");cinemaShade.className="anrsh-cinema-shade";
 const cinemaCaption=document.createElement("div");cinemaCaption.className="anrsh-cinema-caption";
 const cinemaTitle=document.createElement("strong");cinemaTitle.textContent="🇩🇿 بلادي الجزائر";
 const cinemaSub=document.createElement("span");cinemaSub.textContent="أرض التاريخ والجمال";
 const cinemaControls=document.createElement("div");cinemaControls.className="anrsh-cinema-controls";
 const cinemaPrev=document.createElement("button"),cinemaToggle=document.createElement("button"),cinemaNext=document.createElement("button");
 cinemaPrev.type=cinemaToggle.type=cinemaNext.type="button";cinemaPrev.textContent="‹";cinemaToggle.textContent="Ⅱ";cinemaNext.textContent="›";
 cinemaPrev.setAttribute("aria-label","الصورة السابقة");cinemaToggle.setAttribute("aria-label","إيقاف أو تشغيل العرض");cinemaNext.setAttribute("aria-label","الصورة التالية");
 cinemaControls.append(cinemaPrev,cinemaToggle,cinemaNext);cinemaCaption.append(cinemaTitle,cinemaSub);cinema.append(cinemaImg,cinemaShade,cinemaCaption,cinemaControls);
 const folder=document.createElement("button");folder.type="button";folder.className="anrsh-algeria-folder";folder.setAttribute("aria-expanded","false");
 const gridLabel=document.createElement("div");gridLabel.className="anrsh-algeria-album-grid";gridLabel.hidden=true;
 const status=document.createElement("p");status.className="anrsh-algeria-status";status.textContent=lang().loading;
 const topLine=document.createElement("div");topLine.className="anrsh-algeria-topline";strip.insertBefore(topLine,grid);topLine.append(folder,cinema);strip.insertBefore(status,grid);strip.insertBefore(gridLabel,grid);
 // Keep the original six Algeria destination photos already present in the page.
 const originals=[...grid.querySelectorAll("button")].map(b=>({src:b.querySelector("img")?.getAttribute("src"),title:b.getAttribute("aria-label")||b.querySelector("img")?.alt||lang().photo})).filter(x=>x.src);
 const all=[],seen=new Set();
 function add(src,title){if(!src||typeof src!=="string")return;const key=src.trim();if(!key||seen.has(key))return;seen.add(key);all.push({src:key,title:title||lang().photo});}
 originals.forEach(x=>add(x.src,x.title));
 localPhotos.forEach(x=>add(x[0],x[1]));
 let cinemaIndex=0,cinemaTimer=null,cinemaPlaying=true;
 function showCinema(index){
  if(!all.length)return;
  cinemaIndex=(index+all.length)%all.length;const item=all[cinemaIndex];
  cinemaImg.classList.add("is-changing");
  const nextImage=new Image();nextImage.onload=()=>{cinemaImg.src=item.src;cinemaImg.alt=item.title;cinemaTitle.textContent="🇩🇿 "+item.title;cinemaSub.textContent=(cinemaIndex+1)+" / "+all.length+" · تتجدد الصورة كل دقيقة";requestAnimationFrame(()=>cinemaImg.classList.remove("is-changing"));};
  nextImage.onerror=()=>{cinemaImg.classList.remove("is-changing");if(all.length>1)showCinema(cinemaIndex+1);};nextImage.src=item.src;
 }
 function stopCinema(){if(cinemaTimer){clearInterval(cinemaTimer);cinemaTimer=null;}cinemaPlaying=false;cinemaToggle.textContent="▶";}
 function startCinema(){if(cinemaTimer)clearInterval(cinemaTimer);cinemaPlaying=true;cinemaToggle.textContent="Ⅱ";cinemaTimer=setInterval(()=>showCinema(cinemaIndex+1),60000);}
 cinemaPrev.addEventListener("click",()=>showCinema(cinemaIndex-1));cinemaNext.addEventListener("click",()=>showCinema(cinemaIndex+1));cinemaToggle.addEventListener("click",()=>cinemaPlaying?stopCinema():startCinema());
 function render(){
  const w=lang();folder.innerHTML='<span class="anrsh-folder-icon">🇩🇿</span><span><strong data-folder-name></strong><small data-folder-sub></small></span><span class="anrsh-folder-count">'+all.length+' '+w.count+'</span><span class="anrsh-folder-action" data-folder-action></span>';
  folder.querySelector("[data-folder-name]").textContent=w.folder;folder.querySelector("[data-folder-sub]").textContent=w.sub;folder.querySelector("[data-folder-action]").textContent=folder.getAttribute("aria-expanded")==="true"?w.close:w.open;
  if(title){title.querySelector("[data-album-folder]").textContent=w.folder.replace("📁 ","");title.querySelector("[data-album-sub]").textContent=w.sub;}
  status.textContent=all.length?w.loading:w.empty;
  grid.replaceChildren();
  if(all.length){if(!cinemaImg.src)showCinema(0);else{cinemaSub.textContent=(cinemaIndex+1)+" / "+all.length+" · تتجدد الصورة كل دقيقة";}}
  all.forEach((item,index)=>{const b=document.createElement("button");b.type="button";b.className="anrsh-memory-merged-photo";b.setAttribute("aria-label",item.title);const img=document.createElement("img");img.src=item.src;img.alt=item.title;img.loading="lazy";img.decoding="async";img.onerror=()=>{b.remove();};const cap=document.createElement("span");cap.textContent=item.title;b.append(img,cap);b.addEventListener("click",()=>openAlbumPhoto(index));grid.append(b);});
  status.textContent=all.length?all.length+" "+w.count:w.empty;
 }
 function openAlbumPhoto(index){
  let current=index;const old=document.getElementById("anrshMergedPhotoViewer");if(old)old.remove();
  const overlay=document.createElement("div");overlay.id="anrshMergedPhotoViewer";overlay.style.cssText="position:fixed;inset:0;z-index:2147483600;background:#061812ed;display:grid;place-items:center;padding:14px";
  const panel=document.createElement("div");panel.style.cssText="width:min(1000px,100%);max-height:94vh;display:flex;flex-direction:column;gap:10px;align-items:center";
  const bar=document.createElement("div");bar.style.cssText="width:100%;display:flex;justify-content:space-between;align-items:center;gap:8px";
  const cap=document.createElement("strong");cap.style.color="#fff";
  const close=document.createElement("button");close.type="button";close.textContent=lang().closeView;close.style.cssText="padding:10px 14px;border:0;border-radius:8px;background:#f28c28;color:#17324d;font-weight:bold";close.onclick=()=>overlay.remove();
  const img=document.createElement("img");img.style.cssText="max-width:100%;max-height:76vh;object-fit:contain;border-radius:10px";
  const nav=document.createElement("div");nav.style.cssText="display:flex;gap:10px";
  const prev=document.createElement("button"),next=document.createElement("button");for(const b of [prev,next])b.style.cssText="padding:9px 18px;border:0;border-radius:8px;background:#f2a34a;color:#17324d;font-weight:bold";prev.textContent=lang().prev;next.textContent=lang().next;
  function show(){const x=all[current];img.src=x.src;img.alt=x.title;cap.textContent=(current+1)+" / "+all.length+" · "+x.title;}
  prev.onclick=()=>{current=(current-1+all.length)%all.length;show();};next.onclick=()=>{current=(current+1)%all.length;show();};
  nav.append(prev,next);bar.append(cap,close);panel.append(bar,img,nav);overlay.append(panel);overlay.addEventListener("click",e=>{if(e.target===overlay)overlay.remove();});document.body.append(overlay);show();
 }
 folder.addEventListener("click",()=>{const open=folder.getAttribute("aria-expanded")!=="true";folder.setAttribute("aria-expanded",String(open));grid.hidden=!open;status.hidden=!open;folder.querySelector("[data-folder-action]").textContent=open?lang().close:lang().open;});
 const style=document.createElement("style");style.textContent=
 "#anrsh-69-wilayas .anrsh-algeria-topline{display:flex;align-items:stretch;gap:10px;width:100%;margin:8px 0 12px}"+
 "#anrsh-69-wilayas .anrsh-algeria-cinema{position:relative;flex:0 0 clamp(112px,22vw,190px);height:112px;overflow:hidden;border:2px solid #d5b66f;border-radius:12px;background:#071a17;box-shadow:0 5px 16px #06181233;isolation:isolate}"+
 "#anrsh-69-wilayas .anrsh-cinema-image{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:1;transform:scale(1);transition:opacity 1.4s ease,transform 8s ease}"+
 "#anrsh-69-wilayas .anrsh-cinema-image.is-changing{opacity:.12;transform:scale(1.045)}"+
 "#anrsh-69-wilayas .anrsh-cinema-shade{position:absolute;inset:0;background:linear-gradient(0deg,#061812d9 0%,#06181235 45%,#06181208 100%);pointer-events:none}"+
 "#anrsh-69-wilayas .anrsh-cinema-caption{position:absolute;inset:auto 7px 7px 7px;display:flex;flex-direction:column;gap:2px;color:white;text-shadow:0 2px 8px #000;font-size:11px}"+
 "#anrsh-69-wilayas .anrsh-cinema-caption span{font-size:9px;color:#ffe4b5}"+
 "#anrsh-69-wilayas .anrsh-cinema-controls{position:absolute;top:5px;inset-inline-end:5px;display:flex;gap:4px}"+
 "#anrsh-69-wilayas .anrsh-cinema-controls button{width:25px;height:25px;border:1px solid #ffffff88;border-radius:50%;background:#06181299;color:#fff;font-size:17px;line-height:1;cursor:pointer;backdrop-filter:blur(5px)}"+
 "#anrsh-69-wilayas .anrsh-algeria-folder{flex:1 1 auto;min-width:0;width:auto;display:flex;align-items:center;gap:12px;text-align:start;padding:14px 12px;margin:0;border:1px solid #d5b66f;border-radius:14px;background:linear-gradient(120deg,#123d32,#1d5360);color:#fff;cursor:pointer;box-shadow:0 5px 18px #17392c22}"+
 "#anrsh-69-wilayas .anrsh-algeria-folder{width:100%;display:flex;align-items:center;gap:12px;text-align:start;padding:14px 16px;margin:10px 0;border:1px solid #d5b66f;border-radius:14px;background:linear-gradient(120deg,#123d32,#1d5360);color:#fff;cursor:pointer;box-shadow:0 5px 18px #17392c22}"+
 "#anrsh-69-wilayas .anrsh-folder-icon{font-size:28px}#anrsh-69-wilayas .anrsh-folder-count{margin-inline-start:auto;color:#ffe0a4;font-size:12px;white-space:nowrap}"+
 "#anrsh-69-wilayas .anrsh-folder-action{padding:7px 11px;border-radius:8px;background:#f2a34a;color:#17324d;font-weight:800;font-size:12px;white-space:nowrap}"+
 "#anrsh-69-wilayas .anrsh-algeria-folder strong,#anrsh-69-wilayas .anrsh-algeria-folder small{display:block}#anrsh-69-wilayas .anrsh-algeria-folder small{font-size:11px;color:#e4eadf}"+
 "#anrsh-69-wilayas .anrsh-algeria-status{color:var(--muted);font-size:12px;margin:6px 2px}"+
 "#anrsh-69-wilayas .anrsh-history-strip-photos{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px}#anrsh-69-wilayas .anrsh-history-strip-photos[hidden]{display:none!important}"+
 "#anrsh-69-wilayas .anrsh-history-strip-photos button{display:block;min-width:0;width:100%;padding:0;border:1px solid #d8c99e;border-radius:10px;overflow:hidden;background:#fff;cursor:pointer;text-align:center}"+
 "#anrsh-69-wilayas .anrsh-history-strip-photos button img{display:block;width:100%;height:135px;object-fit:cover}"+
 "#anrsh-69-wilayas .anrsh-history-strip-photos button span{display:block;padding:7px;font-weight:700;font-size:12px;color:#17324d}"+
 "@media(max-width:600px){#anrsh-69-wilayas .anrsh-algeria-topline{gap:7px}#anrsh-69-wilayas .anrsh-algeria-cinema{flex-basis:112px;height:88px}#anrsh-69-wilayas .anrsh-algeria-folder{gap:6px;padding:9px 8px}#anrsh-69-wilayas .anrsh-folder-icon{font-size:21px}#anrsh-69-wilayas .anrsh-folder-count{display:none}#anrsh-69-wilayas .anrsh-folder-action{padding:5px 7px;font-size:10px}#anrsh-69-wilayas .anrsh-history-strip-photos{grid-template-columns:repeat(2,minmax(0,1fr))}}";
 document.head.append(style);
 folder.setAttribute("aria-expanded","false");grid.hidden=true;status.hidden=true;render();startCinema();
 // Include every image attached to a published article, including images stored in the magazine API.
 fetch(API+"/api/articles?lang="+encodeURIComponent(document.documentElement.lang||"ar"),{headers:{"Accept":"application/json"}})
  .then(r=>{if(!r.ok)throw new Error("articles "+r.status);return r.json();})
  .then(data=>{(data.articles||[]).forEach(a=>{const name=a.title_ar||a.title||lang().photo;let images=a.images;if(typeof images==="string"){try{images=JSON.parse(images)}catch(_){images=[];}}if(!Array.isArray(images))images=images?[images]:[];images.forEach(p=>add(typeof p==="string"?p:(p.url||p.src||p.image_url||p.image||p.path),(p&&p.alt)|| (p&&p.caption)|| (p&&p.title)||name));if(a.image_url||a.image)add(a.image_url||a.image,name);});render();})
  .catch(()=>{status.textContent=all.length?all.length+" "+lang().count:lang().empty;});
 new MutationObserver(()=>render()).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();

/* ANRSH MAGAZINE — Algeria weather by GPS or wilaya (Open-Meteo, no API key) */
(()=>{"use strict";
 if(window.__ANRSH_WILAYA_WEATHER__)return;window.__ANRSH_WILAYA_WEATHER__=true;
 const wilayas=[
 ["أدرار","Adrar"],["الشلف","Chlef"],["الأغواط","Laghouat"],["أم البواقي","Oum El Bouaghi"],["باتنة","Batna"],["بجاية","Bejaia"],["بسكرة","Biskra"],["بشار","Bechar"],["البليدة","Blida"],["البويرة","Bouira"],["تمنراست","Tamanrasset"],["تبسة","Tebessa"],["تلمسان","Tlemcen"],["تيارت","Tiaret"],["تيزي وزو","Tizi Ouzou"],["الجزائر","Algiers"],["الجلفة","Djelfa"],["جيجل","Jijel"],["سطيف","Setif"],["سعيدة","Saida"],["سكيكدة","Skikda"],["سيدي بلعباس","Sidi Bel Abbes"],["عنابة","Annaba"],["قالمة","Guelma"],["قسنطينة","Constantine"],["المدية","Medea"],["مستغانم","Mostaganem"],["المسيلة","M'Sila"],["معسكر","Mascara"],["ورقلة","Ouargla"],["وهران","Oran"],["البيض","El Bayadh"],["إليزي","Illizi"],["برج بوعريريج","Bordj Bou Arreridj"],["بومرداس","Boumerdes"],["الطارف","El Tarf"],["تندوف","Tindouf"],["تيسمسيلت","Tissemsilt"],["الوادي","El Oued"],["خنشلة","Khenchela"],["سوق أهراس","Souk Ahras"],["تيبازة","Tipaza"],["ميلة","Mila"],["عين الدفلى","Ain Defla"],["النعامة","Naama"],["عين تموشنت","Ain Temouchent"],["غرداية","Ghardaia"],["غليزان","Relizane"],["تيميمون","Timimoun"],["برج باجي مختار","Bordj Badji Mokhtar"],["أولاد جلال","Ouled Djellal"],["بني عباس","Beni Abbes"],["عين صالح","In Salah"],["عين قزام","In Guezzam"],["تقرت","Touggourt"],["جانت","Djanet"],["المغير","El M'Ghair"],["المنيعة","El Meniaa"]
 ];
 const dict={
 ar:{title:"🌦️ طقس الجزائر حسب الولاية",sub:"توقعات مباشرة ومحدثة — اختر ولايتك أو استعمل GPS",gps:"📍 تحديد موقعي GPS",choose:"اختر الولاية",loading:"جارٍ جلب حالة الطقس…",temp:"الحرارة",feels:"المحسوسة",humidity:"الرطوبة",wind:"الرياح",rain:"احتمال المطر",today:"اليوم",days:"توقعات 7 أيام",error:"تعذر جلب الطقس. تحقق من الاتصال وحاول مجدداً.",permission:"اسمح للموقع الجغرافي من إعدادات المتصفح لاستعمال GPS.",updated:"آخر تحديث",source:"المصدر: Open-Meteo",geo:"موقعي الحالي"},
 fr:{title:"🌦️ Météo Algérie par wilaya",sub:"Prévisions actualisées — choisissez une wilaya ou utilisez le GPS",gps:"📍 Ma position GPS",choose:"Choisir une wilaya",loading:"Chargement de la météo…",temp:"Température",feels:"Ressentie",humidity:"Humidité",wind:"Vent",rain:"Risque de pluie",today:"Aujourd’hui",days:"Prévisions sur 7 jours",error:"Météo indisponible. Vérifiez la connexion et réessayez.",permission:"Autorisez la géolocalisation dans le navigateur pour utiliser le GPS.",updated:"Mise à jour",source:"Source : Open-Meteo",geo:"Ma position"},
 en:{title:"🌦️ Algeria weather by wilaya",sub:"Live updated forecast — choose a wilaya or use GPS",gps:"📍 Use my GPS location",choose:"Choose a wilaya",loading:"Loading weather…",temp:"Temperature",feels:"Feels like",humidity:"Humidity",wind:"Wind",rain:"Rain chance",today:"Today",days:"7-day forecast",error:"Weather unavailable. Check your connection and try again.",permission:"Allow location access in your browser to use GPS.",updated:"Updated",source:"Source: Open-Meteo",geo:"My location"}
 };
 const codeText=(c,l)=>{const ar={0:"سماء صافية",1:"صافٍ غالباً",2:"غائم جزئياً",3:"غائم",45:"ضباب",48:"ضباب متجمد",51:"رذاذ خفيف",53:"رذاذ",55:"رذاذ كثيف",61:"مطر خفيف",63:"مطر",65:"مطر غزير",71:"ثلوج خفيفة",73:"ثلوج",75:"ثلوج كثيفة",80:"زخات خفيفة",81:"زخات مطر",82:"زخات غزيرة",95:"عواصف رعدية",96:"عواصف مع برد",99:"عواصف قوية"};
 const fr={0:"Ciel dégagé",1:"Peu nuageux",2:"Partiellement nuageux",3:"Couvert",45:"Brouillard",48:"Brouillard givrant",51:"Bruine légère",53:"Bruine",55:"Bruine dense",61:"Pluie faible",63:"Pluie",65:"Forte pluie",71:"Faible neige",73:"Neige",75:"Forte neige",80:"Averses légères",81:"Averses",82:"Fortes averses",95:"Orages",96:"Orages et grêle",99:"Orages violents"};
 const en={0:"Clear sky",1:"Mainly clear",2:"Partly cloudy",3:"Overcast",45:"Fog",48:"Freezing fog",51:"Light drizzle",53:"Drizzle",55:"Dense drizzle",61:"Light rain",63:"Rain",65:"Heavy rain",71:"Light snow",73:"Snow",75:"Heavy snow",80:"Light showers",81:"Showers",82:"Heavy showers",95:"Thunderstorms",96:"Thunderstorms with hail",99:"Severe thunderstorms"};
 return (l==="fr"?fr:l==="en"?en:ar)[c]||({ar:"متغير",fr:"Variable",en:"Variable"}[l]||"متغير");};
 const lang=()=>["ar","fr","en"].includes(document.documentElement.lang)?document.documentElement.lang:"ar";
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
 function boot(){
  if(document.getElementById("anrsh-weather"))return;
  const mast=document.querySelector(".mast");if(!mast)return;
  const box=el("section");box.id="anrsh-weather";box.dir=lang()==="ar"?"rtl":"ltr";
  const style=el("style");style.textContent=`
  #anrsh-weather{max-width:1100px;margin:22px auto;padding:18px 5%;font-family:Tahoma,Arial,sans-serif}
  #anrsh-weather .weather-shell{background:linear-gradient(135deg,#102f42,#1c5964);color:#fff;border:1px solid #d5b66f;border-radius:17px;padding:clamp(16px,3vw,26px);box-shadow:0 9px 28px #10283c22}
  #anrsh-weather h2{margin:0;color:#ffe0a4;font-size:clamp(21px,3vw,29px)}
  #anrsh-weather .weather-sub{margin:5px 0 16px;color:#e3edf0;font-size:14px}
  #anrsh-weather .weather-controls{display:flex;gap:9px;flex-wrap:wrap}
  #anrsh-weather select,#anrsh-weather button{font:inherit;border-radius:9px;padding:11px 13px;border:1px solid #ffffff88}
  #anrsh-weather select{flex:1;min-width:180px;background:#fff;color:#17324d}
  #anrsh-weather button{background:#f2a34a;color:#17324d;font-weight:800;cursor:pointer}
  #anrsh-weather button:disabled{opacity:.6;cursor:wait}
  #anrsh-weather .weather-status{min-height:24px;margin:12px 0;color:#ffe0a4;font-size:13px}
  #anrsh-weather .weather-place{font-size:18px;font-weight:800;margin:6px 0 12px}
  #anrsh-weather .weather-current{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:9px}
  #anrsh-weather .weather-stat{background:#ffffff13;border:1px solid #ffffff2d;border-radius:11px;padding:12px}
  #anrsh-weather .weather-stat small{display:block;color:#dce9eb;font-size:12px}
  #anrsh-weather .weather-stat strong{display:block;font-size:23px;color:#fff;margin-top:3px}
  #anrsh-weather .weather-days{display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:8px;margin-top:14px}
  #anrsh-weather .weather-day{background:#ffffff12;border:1px solid #ffffff25;border-radius:10px;padding:10px;text-align:center}
  #anrsh-weather .weather-day strong,#anrsh-weather .weather-day span{display:block}
  #anrsh-weather .weather-day small{color:#dce9eb}
  #anrsh-weather .weather-foot{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;color:#dce9eb;font-size:11px;margin-top:14px}
  body.night #anrsh-weather .weather-shell{background:linear-gradient(135deg,#14251f,#203d36)}
  @media(max-width:600px){#anrsh-weather{margin:14px auto}#anrsh-weather .weather-controls>*{width:100%}}
  `;
  const shell=el("div","weather-shell"),h=el("h2"),sub=el("p","weather-sub"),controls=el("div","weather-controls"),select=el("select"),gps=el("button"),status=el("div","weather-status"),place=el("div","weather-place"),current=el("div","weather-current"),daysTitle=el("strong"),days=el("div","weather-days"),foot=el("div","weather-foot");
  select.setAttribute("aria-label","اختيار الولاية");gps.type="button";daysTitle.textContent="";select.append(new Option("—",""));wilayas.forEach((w,i)=>select.add(new Option((i+1).toString().padStart(2,"0")+" — "+w[0],String(i))));
  controls.append(select,gps);shell.append(h,sub,controls,status,place,current,daysTitle,days,foot);box.append(style,shell);mast.insertAdjacentElement("afterend",box);
  function labels(){const t=dict[lang()];box.dir=lang()==="ar"?"rtl":"ltr";h.textContent=t.title;sub.textContent=t.sub;gps.textContent=t.gps;select.options[0].text=t.choose;daysTitle.textContent=t.days;}
  const esc=x=>Number.isFinite(Number(x))?Math.round(Number(x)): "—";
  async function load(lat,lon,name){
   const t=dict[lang()];status.textContent=t.loading;current.replaceChildren();days.replaceChildren();place.textContent=name||"";
   try{
    const url="https://api.open-meteo.com/v1/forecast?latitude="+encodeURIComponent(lat)+"&longitude="+encodeURIComponent(lon)+"&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=7";
    const res=await fetch(url);if(!res.ok)throw new Error("weather");const d=await res.json(),c=d.current,day=d.daily;
    const stats=[[t.temp,esc(c.temperature_2m)+"°"],[t.feels,esc(c.apparent_temperature)+"°"],[t.humidity,esc(c.relative_humidity_2m)+"%"],[t.wind,esc(c.wind_speed_10m)+" km/h"],[t.rain,esc(c.precipitation)+" mm"],[lang()==="ar"?"الحالة":lang()==="fr"?"Conditions":"Conditions",codeText(c.weather_code,lang())]];
    stats.forEach(([a,b])=>{const card=el("div","weather-stat");card.append(el("small","",a),el("strong","",b));current.append(card)});
    day.time.forEach((date,i)=>{const card=el("div","weather-day"),dt=new Date(date+"T12:00:00");card.append(el("small","",dt.toLocaleDateString(lang()==="ar"?"ar-DZ":lang()==="fr"?"fr-FR":"en-US",{weekday:"short",day:"numeric",month:"short"})),el("strong","","☀️ "+esc(day.temperature_2m_max[i])+"° / "+esc(day.temperature_2m_min[i])+"°"),el("span","",codeText(day.weather_code[i],lang())),el("small","",(lang()==="ar"?"احتمال المطر ":lang()==="fr"?"Pluie ":"Rain ")+esc(day.precipitation_probability_max[i])+"%"));days.append(card)});
    status.textContent=codeText(c.weather_code,lang())+" · "+t.updated+" "+new Date().toLocaleTimeString(lang()==="ar"?"ar-DZ":lang()==="fr"?"fr-FR":"en-US",{hour:"2-digit",minute:"2-digit"});
    foot.replaceChildren(el("span","",t.source),el("span","",d.timezone||""));
   }catch(e){status.textContent=t.error;}
  }
  async function chooseWilaya(index){
   if(index==="")return;const w=wilayas[Number(index)];if(!w)return;status.textContent=dict[lang()].loading;
   try{const g=await fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(w[1])+"&count=1&language=en&format=json");const j=await g.json();if(!j.results?.length)throw new Error("geo");const p=j.results[0];await load(p.latitude,p.longitude,w[0]+" — "+p.name);}catch(e){status.textContent=dict[lang()].error;}
  }
  select.addEventListener("change",()=>chooseWilaya(select.value));
  gps.addEventListener("click",()=>{
   if(!navigator.geolocation){status.textContent=dict[lang()].permission;return;}
   gps.disabled=true;status.textContent=dict[lang()].loading;
   navigator.geolocation.getCurrentPosition(pos=>{gps.disabled=false;select.value="";load(pos.coords.latitude,pos.coords.longitude,dict[lang()].geo);},()=>{gps.disabled=false;status.textContent=dict[lang()].permission;},{enableHighAccuracy:true,timeout:12000,maximumAge:300000});
  });
  document.addEventListener("click",e=>{if(e.target.closest(".langs button,.mast-langs button"))setTimeout(labels,50)});
  labels();select.value="24";chooseWilaya("24");
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
 setTimeout(boot,500);setTimeout(boot,1500);
})(); 
