/* ANRSH PRESSE 2027 — Official Document Vault
   Links only to publications hosted by SONATRACH; no third-party tracking or database writes. */
(()=>{"use strict";
const L={
ar:{tag:"OFFICIAL DIGITAL ARCHIVE",title:"خزانة الوثائق والمراجع الرسمية",sub:"وثائق وتقارير ومنشورات أصلية من سوناطراك، محفوظة في مرجع واحد للباحثين والقراء.",search:"ابحث في الوثائق أو السنوات…",open:"فتح الوثيقة الرسمية",reports:"تقارير سنوية",news:"منشورات سوناطراك نيوز",metrics:"أحدث مؤشرات منشورة · 2025",prod:"الإنتاج الأولي للمحروقات",sales:"إجمالي المبيعات",exports:"رقم الأعمال عند التصدير",net:"النتيجة الصافية",source:"المصدر: التقرير السنوي لسوناطراك 2025",empty:"لا توجد وثائق مطابقة."},
fr:{tag:"ARCHIVE NUMÉRIQUE OFFICIELLE",title:"Réserve documentaire et références officielles",sub:"Rapports et publications originaux de SONATRACH réunis dans un espace de référence.",search:"Rechercher un document ou une année…",open:"Ouvrir le document officiel",reports:"Rapports annuels",news:"Publications SONATRACH News",metrics:"Derniers indicateurs publiés · 2025",prod:"Production primaire d’hydrocarbures",sales:"Ventes totales",exports:"Chiffre d’affaires à l’export",net:"Résultat net",source:"Source : Rapport annuel SONATRACH 2025",empty:"Aucun document correspondant."},
en:{tag:"OFFICIAL DIGITAL ARCHIVE",title:"Official document vault & references",sub:"Original SONATRACH reports and publications brought together in one reference space.",search:"Search documents or years…",open:"Open official document",reports:"Annual reports",news:"SONATRACH News publications",metrics:"Latest published indicators · 2025",prod:"Primary hydrocarbon production",sales:"Total sales",exports:"Export revenue",net:"Net result",source:"Source: SONATRACH 2025 Annual Report",empty:"No matching documents."}
};
const docs=[
{y:"2025",kind:"report",ar:"التقرير السنوي 2025",fr:"Rapport annuel 2025",en:"2025 Annual Report",url:"https://sonatrach.com/wp-content/uploads/2026/10/RAPPORT-ANNUEL-2025.pdf",desc:{ar:"الأداء والإنتاج والاستثمارات والمشاريع والموارد البشرية.",fr:"Performances, production, investissements, projets et ressources humaines.",en:"Performance, production, investments, projects and human resources."}},
{y:"2024",kind:"report",ar:"التقرير السنوي 2024",fr:"Rapport annuel 2024",en:"2024 Annual Report",url:"https://sonatrach.com/wp-content/uploads/2025/12/RA_2024_FR_08-dec.pdf",desc:{ar:"الحصيلة السنوية والإنجازات والبيانات المؤسسية.",fr:"Bilan annuel, réalisations et données institutionnelles.",en:"Annual review, achievements and corporate data."}},
{y:"2023",kind:"report",ar:"التقرير السنوي 2023",fr:"Rapport annuel 2023",en:"2023 Annual Report",url:"https://sonatrach.com/wp-content/uploads/2023/12/Rapport_Annuel_2023_FR_WEB-1.pdf",desc:{ar:"سنة الاحتفال بالذكرى الستين لتأسيس سوناطراك.",fr:"L’année de la célébration du 60e anniversaire de SONATRACH.",en:"The year SONATRACH celebrated its 60th anniversary."}},
{y:"2022",kind:"report",ar:"الحصيلة السنوية 2022 · النسخة العربية",fr:"Rapport annuel 2022 · Version française",en:"2022 Annual Report · French edition",url:"https://sonatrach.com/wp-content/uploads/2022/12/RA_2022_FR_Web.pdf",desc:{ar:"يتضمن فصلاً تاريخياً من 1963 إلى 2023 ومحاور الرقمنة والموارد البشرية.",fr:"Comprend l’historique 1963–2023, la digitalisation et les ressources humaines.",en:"Includes the 1963–2023 history, digitalization and human resources."}},
{y:"2026",kind:"news",ar:"سوناطراك نيوز · العدد 53",fr:"SONATRACH News · N°53",en:"SONATRACH News · Issue 53",url:"https://sonatrach.com/wp-content/uploads/2026/11/SONATRACH-NEWS-N%C2%B053.pdf",desc:{ar:"منشور مؤسسي حديث، نوفمبر 2026.",fr:"Publication institutionnelle récente, novembre 2026.",en:"Recent corporate publication, November 2026."}},
{y:"2026",kind:"news",ar:"سوناطراك نيوز · العدد 52",fr:"SONATRACH News · N°52",en:"SONATRACH News · Issue 52",url:"https://sonatrach.com/wp-content/uploads/2026/09/SONATRACH-NEWS-N%C2%B052.pdf",desc:{ar:"منشور مؤسسي، سبتمبر 2026.",fr:"Publication institutionnelle, septembre 2026.",en:"Corporate publication, September 2026."}},
{y:"archive",kind:"catalog",ar:"فهرس تقارير ومنشورات سوناطراك",fr:"Catalogue des rapports et publications SONATRACH",en:"SONATRACH reports & publications catalogue",url:"https://sonatrach.com/fr/pdf-downloads/",desc:{ar:"المرجع الرسمي لاكتشاف الإصدارات الجديدة والقديمة.",fr:"Catalogue officiel pour consulter les publications récentes et archivées.",en:"Official catalogue for recent and archived publications."}}
];
const norm=s=>(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function init(){
 const hub=document.getElementById("anrsh-knowledge-hub");if(!hub||hub.dataset.vaultReady)return;hub.dataset.vaultReady="1";
 const lang=()=>L[document.documentElement.lang]||L.ar;
 const vault=document.createElement("section");vault.className="akh-vault";
 vault.innerHTML='<header class="akh-vault-head"><div><span class="akh-vault-tag"></span><h4 class="akh-vault-title"></h4><p class="akh-vault-sub"></p></div><span class="akh-vault-icon" aria-hidden="true">▤</span></header><div class="akh-vault-metrics"><h5 class="akh-vault-metric-title"></h5><div class="akh-vault-stat-grid"><div><strong>193.7</strong><span>Million TEP</span><small class="v-prod"></small></div><div><strong>165.1</strong><span>Million TEP</span><small class="v-sales"></small></div><div><strong>5,230</strong><span>Milliards DA</span><small class="v-exports"></small></div><div><strong>603</strong><span>Milliards DA</span><small class="v-net"></small></div></div><p class="akh-vault-source"></p></div><div class="akh-vault-toolbar"><input type="search" class="akh-vault-search" autocomplete="off"><span class="akh-vault-count"></span></div><div class="akh-vault-grid"></div>';
 const footer=hub.querySelector(".akh-footer");hub.insertBefore(vault,footer||null);
 const search=vault.querySelector("input"),grid=vault.querySelector(".akh-vault-grid");
 function render(){
  const w=lang(),q=norm(search.value);
  vault.querySelector(".akh-vault-tag").textContent=w.tag;vault.querySelector(".akh-vault-title").textContent=w.title;vault.querySelector(".akh-vault-sub").textContent=w.sub;search.placeholder=w.search;
  vault.querySelector(".akh-vault-metric-title").textContent=w.metrics;
  vault.querySelector(".v-prod").textContent=w.prod;vault.querySelector(".v-sales").textContent=w.sales;vault.querySelector(".v-exports").textContent=w.exports;vault.querySelector(".v-net").textContent=w.net;vault.querySelector(".akh-vault-source").textContent=w.source;
  const filtered=docs.filter(d=>!q||norm([d.y,d.ar,d.fr,d.en,d.desc.ar,d.desc.fr,d.desc.en].join(" ")).includes(q));
  grid.replaceChildren();
  filtered.forEach(d=>{const card=document.createElement("article");card.className="akh-doc-card";
   const meta=document.createElement("span");meta.className="akh-doc-meta";meta.textContent=d.kind==="report"?w.reports:d.kind==="news"?w.news:"SONATRACH";
   const title=document.createElement("h5");title.textContent=d[document.documentElement.lang]||d.ar;
   const desc=document.createElement("p");desc.textContent=d.desc[document.documentElement.lang]||d.desc.ar;
   const link=document.createElement("a");link.href=d.url;link.target="_blank";link.rel="noopener noreferrer";link.textContent=w.open+" ↗";
   card.append(meta,title,desc,link);grid.append(card);
  });
  vault.querySelector(".akh-vault-count").textContent=filtered.length+" / "+docs.length;
  if(!filtered.length){const p=document.createElement("p");p.className="akh-empty";p.textContent=w.empty;grid.append(p);}
 }
 search.addEventListener("input",render);
 new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
 render();
}
const watch=new MutationObserver(()=>{if(document.getElementById("anrsh-knowledge-hub")){init();watch.disconnect();}});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>watch.observe(document.body,{childList:true,subtree:true}),{once:true});
else watch.observe(document.body,{childList:true,subtree:true});
})();