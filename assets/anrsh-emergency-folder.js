/* ANRSH PRESSE — independent emergency numbers folder */
(() => {
  "use strict";
  const init = () => {
    if (document.getElementById("anrsh-emergency-folder")) return;
    const labels = {
      ar: {title:"أرقام النجدة",sub:"خدمات الطوارئ والحماية في الجزائر",open:"فتح المجلد",back:"العودة إلى المجلة",hint:"اضغط على الجهة لعرض أرقامها، ثم اضغط على الرقم لإجراء الاتصال مباشرة.",call:"اتصال مباشر",official:"الموقع الرسمي",police:"الأمن الوطني – الشرطة",gendarmerie:"الدرك الوطني",civil:"الحماية المدنية",policeUse:"للبلاغات الأمنية وطلب تدخل الشرطة",gendUse:"للتبليغ وطلب المساعدة والتدخل الأمني",civilUse:"للحريق وحوادث المرور والإسعاف والإنقاذ",note:"الأرقام المعروضة أرقام وطنية منشورة في المصادر المشار إليها. عند الاتصال، اذكر الولاية والبلدية والعنوان أو أقرب معلم بوضوح."},
      fr: {title:"Numéros d’urgence",sub:"Services d’urgence et de protection en Algérie",open:"Ouvrir le dossier",back:"Retour au magazine",hint:"Choisissez un service pour afficher ses numéros. Touchez un numéro pour appeler directement.",call:"Appeler",official:"Site officiel",police:"Sûreté nationale – Police",gendarmerie:"Gendarmerie nationale",civil:"Protection civile",policeUse:"Pour les signalements et les urgences de police",gendUse:"Pour signaler un incident et demander assistance ou intervention",civilUse:"Incendies, accidents de la route, secours et sauvetage",note:"Les numéros affichés sont des numéros nationaux publiés dans les sources indiquées. Précisez la wilaya, la commune, l’adresse ou un repère proche."},
      en: {title:"Emergency numbers",sub:"Emergency and protection services in Algeria",open:"Open folder",back:"Back to magazine",hint:"Choose a service to view its numbers. Tap a number to call directly.",call:"Call now",official:"Official website",police:"National Security – Police",gendarmerie:"National Gendarmerie",civil:"Civil Protection",policeUse:"For security reports and police emergencies",gendUse:"To report incidents and request assistance or intervention",civilUse:"Fires, road accidents, ambulance and rescue",note:"The numbers shown are national numbers published in the cited sources. Clearly provide the wilaya, municipality, address or a nearby landmark."}
    };
    const lang = () => { const l=(document.documentElement.lang||"ar").slice(0,2).toLowerCase(); return labels[l]?l:"ar"; };
    const root=document.createElement("section");
    root.id="anrsh-emergency-folder";
    root.className="section";
    root.innerHTML='<button type="button" class="aef-tile" aria-haspopup="dialog"><span class="aef-mark">SOS</span><span class="aef-copy"><strong data-aef-title></strong><small data-aef-sub></small><em data-aef-open></em></span><span class="aef-folder">📁</span></button>';
    const modal=document.createElement("div");
    modal.className="aef-modal"; modal.hidden=true; modal.setAttribute("role","dialog"); modal.setAttribute("aria-modal","true");
    modal.innerHTML='<div class="aef-shell"><header class="aef-head"><div><span class="aef-mark">SOS</span><span><strong data-aef-title></strong><small data-aef-sub></small></span></div><button type="button" class="aef-close">×</button></header><p class="aef-hint" data-aef-hint></p><div class="aef-grid"></div><p class="aef-note" data-aef-note></p><button type="button" class="aef-back" data-aef-back></button></div>';
    const style=document.createElement("style");
    style.textContent=`
      #anrsh-emergency-folder{margin:18px auto}
      .aef-tile{width:100%;display:flex;align-items:center;gap:16px;padding:18px;border:1px solid #f28c28;border-radius:16px;background:linear-gradient(120deg,#102b42,#17324d 72%,#24465c);color:#fff;text-align:start;cursor:pointer;box-shadow:0 12px 30px #102b4230}
      .aef-mark{width:72px;height:72px;flex:none;display:grid;place-items:center;border-radius:15px;background:#fff;color:#c8102e;border:3px solid #f28c28;font-size:24px;font-weight:900;letter-spacing:1px}
      .aef-copy{display:flex;flex:1;flex-direction:column;gap:5px}.aef-copy strong{font-size:clamp(20px,3vw,26px);color:#fff}.aef-copy small{color:#d8e2e9}.aef-copy em{font-style:normal;color:#ffbd72;font-weight:700;font-size:13px}.aef-folder{font-size:32px}
      .aef-modal{position:fixed;inset:0;z-index:2147483000;overflow:auto;padding:12px;background:#071725eF}.aef-modal[hidden]{display:none}
      .aef-shell{max-width:980px;margin:12px auto 30px;padding:18px;border:1px solid #f28c28;border-radius:17px;background:#f7f5ef;color:#263c4b;box-shadow:0 18px 55px #0007}
      .aef-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:12px;background:#17324d;color:white;border-bottom:3px solid #f28c28}
      .aef-head>div{display:flex;align-items:center;gap:12px}.aef-head strong,.aef-head small{display:block}.aef-head strong{font-size:21px;color:white}.aef-head small{color:#ffbd72;font-size:12px;margin-top:4px}
      .aef-close,.aef-back{border:1px solid #f28c28;border-radius:9px;background:#f28c28;color:#17324d;padding:9px 14px;font-weight:800;cursor:pointer}.aef-close{font-size:24px;line-height:1}
      .aef-hint,.aef-note{line-height:1.9;padding:12px 14px;background:#fff;border-radius:9px;margin:14px 0;color:#34495a}
      .aef-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
      .aef-card{background:white;border:1px solid #e4d7c7;border-top:4px solid #f28c28;border-radius:13px;padding:15px;display:flex;flex-direction:column;gap:9px}
      .aef-card-top{display:flex;align-items:center;gap:10px;min-height:56px}.aef-emblem{width:54px;height:54px;flex:none;display:grid;place-items:center;border-radius:50%;border:2px solid #f28c28;background:#17324d;color:#fff;font-size:25px}
      .aef-card h3{font-size:17px;line-height:1.5;margin:0;color:#17324d}.aef-card p{font-size:13px;line-height:1.7;margin:0;color:#5a6872}
      .aef-number{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px;border-radius:9px;background:#fff4e8;border:1px solid #f4d2ad}
      .aef-number b{font-size:24px;letter-spacing:1px;color:#17324d;direction:ltr}.aef-number a{font-size:12px;font-weight:800;color:#9a4e00;text-decoration:none}
      .aef-source{font-size:12px;color:#8b5a1a;text-decoration:underline;margin-top:auto}
      body.night .aef-shell{background:#142534;color:#e7eee8}body.night .aef-card,body.night .aef-hint,body.night .aef-note{background:#1b2b3b;color:#e7eee8}body.night .aef-card h3{color:#fff}body.night .aef-card p{color:#d8e2e9}body.night .aef-number{background:#263442}body.night .aef-number b{color:#fff}
      @media(max-width:700px){.aef-grid{grid-template-columns:1fr}.aef-shell{padding:10px}.aef-mark{width:58px;height:58px}.aef-tile{padding:13px;gap:10px}}
    `;
    document.head.appendChild(style);
    const anchor=document.getElementById("anrsh-family-folder")||document.getElementById("social-offices");
    if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(root,anchor); else document.body.appendChild(root);
    document.body.appendChild(modal);
    const data=[
      {key:"gend",icon:"🛡️",numbers:["1055"],url:"https://www.mdn.dz/site_cgn/sommaire/services/1055/1055_ar.php",desc:"gendUse"},
      {key:"police",icon:"👮",numbers:["1548","17","104"],url:"https://www.algeriepolice.dz/",desc:"policeUse"},
      {key:"civil",icon:"🚒",numbers:["14","1021"],url:"https://dgpc.dz/",desc:"civilUse"}
    ];
    const grid=modal.querySelector(".aef-grid");
    function render(){
      const c=labels[lang()];
      root.querySelector("[data-aef-title]").textContent=c.title;
      root.querySelector("[data-aef-sub]").textContent=c.sub;
      root.querySelector("[data-aef-open]").textContent=c.open;
      modal.querySelectorAll("[data-aef-title]").forEach(e=>e.textContent=c.title);
      modal.querySelectorAll("[data-aef-sub]").forEach(e=>e.textContent=c.sub);
      modal.querySelector("[data-aef-hint]").textContent=c.hint;
      modal.querySelector("[data-aef-note]").textContent=c.note;
      modal.querySelector("[data-aef-back]").textContent=c.back;
      modal.dir=lang()==="ar"?"rtl":"ltr";
      grid.innerHTML=data.map(d=>'<article class="aef-card"><div class="aef-card-top"><span class="aef-emblem" aria-hidden="true">'+d.icon+'</span><h3>'+c[d.key==="gend"?"gendarmerie":d.key]+'</h3></div><p>'+c[d.desc]+'</p>'+d.numbers.map(n=>'<div class="aef-number"><b>'+n+'</b><a href="tel:'+n+'">'+c.call+'</a></div>').join("")+'<a class="aef-source" href="'+d.url+'" target="_blank" rel="noopener noreferrer">'+c.official+'</a></article>').join("");
    }
    const open=()=>{render();modal.hidden=false;document.body.style.overflow="hidden";modal.querySelector(".aef-close").focus();};
    const close=()=>{modal.hidden=true;document.body.style.overflow="";root.querySelector("button").focus();};
    root.querySelector("button").addEventListener("click",open);
    modal.querySelector(".aef-close").addEventListener("click",close);
    modal.querySelector("[data-aef-back]").addEventListener("click",close);
    modal.addEventListener("click",e=>{if(e.target===modal)close();});
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden)close();});
    new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
    render();
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true}); else init();
})();