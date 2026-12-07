(()=>{"use strict";
if(window.__ANRSH_WILAYA_BACKGROUNDS__)return;window.__ANRSH_WILAYA_BACKGROUNDS__=true;
const places=[{"ar":"أدرار","en":"Adrar"},{"ar":"الشلف","en":"Chlef"},{"ar":"الأغواط","en":"Laghouat"},{"ar":"أم البواقي","en":"Oum El Bouaghi"},{"ar":"باتنة","en":"Batna"},{"ar":"بجاية","en":"Bejaia"},{"ar":"بسكرة","en":"Biskra"},{"ar":"بشار","en":"Bechar"},{"ar":"البليدة","en":"Blida"},{"ar":"البويرة","en":"Bouira"},{"ar":"تمنراست","en":"Tamanrasset"},{"ar":"تبسة","en":"Tebessa"},{"ar":"تلمسان","en":"Tlemcen"},{"ar":"تيارت","en":"Tiaret"},{"ar":"تيزي وزو","en":"Tizi Ouzou"},{"ar":"الجزائر","en":"Algiers"},{"ar":"الجلفة","en":"Djelfa"},{"ar":"جيجل","en":"Jijel"},{"ar":"سطيف","en":"Setif"},{"ar":"سعيدة","en":"Saida"},{"ar":"سكيكدة","en":"Skikda"},{"ar":"سيدي بلعباس","en":"Sidi Bel Abbes"},{"ar":"عنابة","en":"Annaba"},{"ar":"قالمة","en":"Guelma"},{"ar":"قسنطينة","en":"Constantine"},{"ar":"المدية","en":"Medea"},{"ar":"مستغانم","en":"Mostaganem"},{"ar":"المسيلة","en":"M'Sila"},{"ar":"معسكر","en":"Mascara"},{"ar":"ورقلة","en":"Ouargla"},{"ar":"وهران","en":"Oran"},{"ar":"البيض","en":"El Bayadh"},{"ar":"إليزي","en":"Illizi"},{"ar":"برج بوعريريج","en":"Bordj Bou Arreridj"},{"ar":"بومرداس","en":"Boumerdes"},{"ar":"الطارف","en":"El Tarf"},{"ar":"تندوف","en":"Tindouf"},{"ar":"تيسمسيلت","en":"Tissemsilt"},{"ar":"الوادي","en":"El Oued"},{"ar":"خنشلة","en":"Khenchela"},{"ar":"سوق أهراس","en":"Souk Ahras"},{"ar":"تيبازة","en":"Tipaza"},{"ar":"ميلة","en":"Mila"},{"ar":"عين الدفلى","en":"Ain Defla"},{"ar":"النعامة","en":"Naama"},{"ar":"عين تموشنت","en":"Ain Temouchent"},{"ar":"غرداية","en":"Ghardaia"},{"ar":"غليزان","en":"Relizane"},{"ar":"تيميمون","en":"Timimoun"},{"ar":"برج باجي مختار","en":"Bordj Badji Mokhtar"},{"ar":"أولاد جلال","en":"Ouled Djellal"},{"ar":"بني عباس","en":"Beni Abbes"},{"ar":"عين صالح","en":"In Salah"},{"ar":"عين قزام","en":"In Guezzam"},{"ar":"تقرت","en":"Touggourt"},{"ar":"جانت","en":"Djanet"},{"ar":"المغير","en":"El M'Ghair"},{"ar":"المنيعة","en":"El Meniaa"},{"ar":"أفلو","en":"Aflou"},{"ar":"بريكة","en":"Barika"},{"ar":"القنطرة","en":"El Kantara"},{"ar":"بئر العاتر","en":"Bir El Ater"},{"ar":"العريشة","en":"El Aricha"},{"ar":"قصر الشلالة","en":"Ksar Chellala"},{"ar":"عين وسارة","en":"Ain Ouessara"},{"ar":"مسعد","en":"Messaad"},{"ar":"قصر البخاري","en":"Ksar El Boukhari"},{"ar":"بوسعادة","en":"Bou Saada"},{"ar":"الأبيض سيدي الشيخ","en":"El Abiodh Sidi Cheikh"}];
const INTERVAL=10*60*1000,API="https://commons.wikimedia.org/w/api.php";
let index=0,timer=null,busy=false;
try{const saved=Number(localStorage.getItem("anrsh_wilaya_bg_index"));if(Number.isInteger(saved)&&saved>=0&&saved<places.length)index=saved;}catch(_){}
function applyCandidates(candidates,place){
 let candidateIndex=0;
 const tryNext=()=>{
  if(candidateIndex>=candidates.length){console.warn("ANRSH: no usable Commons image for",place.en);return;}
  const url=candidates[candidateIndex++],probe=new Image();
  probe.onload=()=>{
   const safe=JSON.stringify(url);
   document.body.style.setProperty("background-image",'linear-gradient(rgba(244,242,235,.58),rgba(244,242,235,.58)),url('+safe+')','important');
   document.body.style.setProperty("background-size","cover","important");
   document.body.style.setProperty("background-position","center","important");
   document.body.style.setProperty("background-attachment","fixed","important");
   const cover=document.querySelector(".cover");
   if(cover)cover.style.setProperty("background-image",'linear-gradient(110deg,rgba(7,22,31,.70),rgba(13,59,48,.66)),url('+safe+')','important');
   document.documentElement.dataset.anrshWilayaBackground=place.en;
   const label=document.getElementById("anrshWilayaBackgroundLabel")||document.createElement("div");
   label.id="anrshWilayaBackgroundLabel";label.textContent="خلفية من ولاية "+place.ar;
   label.setAttribute("aria-live","polite");
   label.style.cssText="position:fixed;left:8px;bottom:8px;z-index:9000;padding:5px 9px;border-radius:12px;background:#102b43d9;color:#fff;font:12px Tahoma,Arial,sans-serif;pointer-events:none";
   if(!label.isConnected)document.body.appendChild(label);
   try{localStorage.setItem("anrsh_wilaya_bg_index",String(index));}catch(_){}
  };
  probe.onerror=tryNext;
  probe.src=url;
 };
 tryNext();
}
async function loadOne(){
 if(busy)return;busy=true;const place=places[index];
 try{
  const q=encodeURIComponent(place.en+" Algeria");
  const url=API+"?action=query&generator=search&gsrsearch="+q+"&gsrnamespace=6&gsrlimit=15&prop=imageinfo&iiprop=url&iiurlwidth=1800&format=json&origin=*";
  const response=await fetch(url,{mode:"cors",cache:"no-store"});
  if(!response.ok)throw Error("Commons API "+response.status);
  const data=await response.json(),pages=Object.values(data.query&&data.query.pages||{});
  const candidates=pages.map(x=>x.imageinfo&&x.imageinfo[0]&&(x.imageinfo[0].thumburl||x.imageinfo[0].url)).filter(Boolean);
  if(!candidates.length)throw Error("No image for "+place.en);
  applyCandidates(candidates,place);
 }catch(error){console.warn("ANRSH wilaya background:",place.en,error);}
 finally{index=(index+1)%places.length;busy=false;schedule();}
}
function schedule(){if(timer)clearTimeout(timer);timer=setTimeout(loadOne,INTERVAL);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",loadOne,{once:true});else loadOne();
document.addEventListener("visibilitychange",()=>{if(!document.hidden){if(timer){clearTimeout(timer);timer=null;}loadOne();}});
window.addEventListener("pageshow",()=>{if(!busy)loadOne();});
schedule();
})();