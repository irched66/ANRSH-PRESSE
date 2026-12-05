/* ANRSH PRESSE 2027 — Smart Knowledge Library & Sonatrach Memory
   Local relevance search over verified timeline entries and already-published magazine articles.
   No article/API/database records are modified; no query is sent to a third party. */
(()=> {
 "use strict";
 const DATA = [
  {y:"1963",t:{ar:"تأسيس سوناطراك",fr:"Création de SONATRACH",en:"SONATRACH is founded"},d:{ar:"تأسست الشركة الوطنية لنقل وتسويق المحروقات في 31 ديسمبر 1963، غداة استقلال الجزائر.",fr:"La Société nationale pour le transport et la commercialisation des hydrocarbures est créée le 31 décembre 1963, au lendemain de l’indépendance.",en:"The National Company for the Transport and Marketing of Hydrocarbons was founded on 31 December 1963, shortly after independence."},k:"تأسيس إنشاء الشركة الوطنية التاريخ foundation creation"},
  {y:"1964",t:{ar:"بداية المنشآت الصناعية الكبرى",fr:"Premières grandes installations industrielles",en:"First major industrial facilities"},d:{ar:"دخول مركب تمييع الغاز GL4Z المعروف باسم CAMEL ومصفاة الجزائر RA1G حيز التشغيل.",fr:"Mise en service du complexe de liquéfaction GL4Z, connu sous le nom CAMEL, et de la raffinerie d’Alger RA1G.",en:"Commissioning of the GL4Z liquefaction complex, known as CAMEL, and the Algiers refinery RA1G."},k:"غاز تمييع مصفاة الجزائر CAMEL GL4Z RA1G gas liquefaction refinery"},
  {y:"1965",t:{ar:"توسيع مجالات الاستثمار",fr:"Élargissement des activités d’investissement",en:"Expansion into new investment activities"},d:{ar:"اتفاقيات الجزائر لسنة 1965 أتاحت للشركة الاستثمار في أنشطة البحث والإنتاج والتطوير.",fr:"Les accords d’Alger de 1965 permettent à la société d’investir dans la recherche, la production et le développement.",en:"The 1965 Algiers agreements enabled the company to invest in exploration, production and development."},k:"اتفاقيات الجزائر البحث الإنتاج التطوير exploration production development"},
  {y:"1966",t:{ar:"أول خط أنابيب نفطي",fr:"Premier oléoduc",en:"First oil pipeline"},d:{ar:"وضع خط الأنابيب OZ1 حيز الخدمة ليربط حوض الحمراء بأرزيو، مع انطلاق مسار تأميم أنشطة التكرير والتوزيع.",fr:"Mise en service de l’oléoduc OZ1 reliant Haoud El Hamra à Arzew, et lancement du processus de nationalisation du raffinage et de la distribution.",en:"The OZ1 pipeline linking Haoud El Hamra to Arzew entered service; the nationalization process in refining and distribution began."},k:"OZ1 حوض الحمراء أرزيو أنابيب تأميم pipeline nationalization"},
  {y:"1967",t:{ar:"اكتشاف البرمة وأول محطة خدمات",fr:"Découverte d’El Borma et première station-service",en:"El Borma discovery and first service station"},d:{ar:"تحقيق أول اكتشاف نفطي لسوناطراك في البرمة، وافتتاح أول محطة خدمات تابعة لها.",fr:"SONATRACH réalise sa première découverte pétrolière à El Borma et inaugure sa première station-service.",en:"SONATRACH made its first oil discovery at El Borma and inaugurated its first service station."},k:"البرمة اكتشاف نفط محطة خدمات El Borma oil discovery station"},
  {y:"1970",t:{ar:"هيكلة تنظيمية جديدة",fr:"Nouvelle organisation",en:"A new organizational structure"},d:{ar:"اعتماد مخطط تنظيمي يتضمن أربعة أقسام عملياتية وست مديريات مركزية.",fr:"Mise en place d’un schéma comprenant quatre divisions opérationnelles et six directions centrales.",en:"A new structure was implemented with four operating divisions and six central departments."},k:"تنظيم هيكلة أقسام مديريات structure organization"},
  {y:"1971",t:{ar:"24 فبراير: تأميم المحروقات",fr:"24 février : nationalisation des hydrocarbures",en:"24 February: nationalization of hydrocarbons"},d:{ar:"شكل قرار تأميم المحروقات محطة مفصلية في مسار التحكم الوطني في الثروة الطاقوية.",fr:"La nationalisation des hydrocarbures marque une étape majeure dans la maîtrise nationale des ressources énergétiques.",en:"The nationalization of hydrocarbons marked a major step in national control of energy resources."},k:"24 فبراير تأميم المحروقات حاسي الرمل ناقلة الغاز nationalization"},
  {y:"1972",t:{ar:"تشغيل مركب سكيكدة",fr:"Mise en service du complexe de Skikda",en:"Skikda complex enters service"},d:{ar:"دخول مركب التمييع GL1K بسكيكدة حيز التشغيل.",fr:"Mise en service du complexe de liquéfaction GL1K à Skikda.",en:"The GL1K liquefaction complex in Skikda entered service."},k:"سكيكدة GL1K تمييع الغاز liquefaction"},
  {y:"1973",t:{ar:"تطوير حاسي الرمل",fr:"Développement de Hassi R’Mel",en:"Hassi R’Mel development"},d:{ar:"إطلاق مخطط تطوير حاسي الرمل لتعزيز قدرات إنتاج الغاز الطبيعي.",fr:"Lancement du plan de développement de Hassi R’Mel afin de renforcer les capacités de production de gaz naturel.",en:"A development plan for Hassi R’Mel was launched to expand natural gas production capacity."},k:"حاسي الرمل الغاز الطبيعي إنتاج Hassi Rmel natural gas"},
  {y:"1975",t:{ar:"تعزيز قدرات حاسي الرمل",fr:"Renforcement des capacités de Hassi R’Mel",en:"Expansion of Hassi R’Mel capacity"},d:{ar:"إطلاق برنامج تطوير لحقل حاسي الرمل يستهدف رفع قدرات استخراج الغاز الطبيعي.",fr:"Lancement d’un programme de développement du gisement de Hassi R’Mel visant à accroître les capacités d’extraction du gaz naturel.",en:"A Hassi R’Mel development program was launched to increase natural gas extraction capacity."},k:"حاسي الرمل تطوير الغاز"},
  {y:"1977",t:{ar:"مخطط VALHYD",fr:"Plan VALHYD",en:"The VALHYD plan"},d:{ar:"اعتماد مخطط توجيهي طويل المدى عُرف باسم VALHYD للفترة 1976–2005.",fr:"Adoption du plan directeur VALHYD couvrant la période 1976–2005.",en:"The long-term VALHYD master plan for 1976–2005 was adopted."},k:"VALHYD مخطط توجيهي استراتيجية plan strategy"},
  {y:"1978",t:{ar:"توسيع منشآت التمييع بأرزيو",fr:"Développement des complexes de liquéfaction d’Arzew",en:"Expansion of Arzew liquefaction facilities"},d:{ar:"دخول مركب GL1Z للتمييع بأرزيو حيز التشغيل.",fr:"Mise en service du complexe de liquéfaction GL1Z à Arzew.",en:"The GL1Z liquefaction complex in Arzew entered service."},k:"أرزيو GL1Z الغاز liquefaction"},
  {y:"1979",t:{ar:"مواصلة تطوير منشآت الغاز",fr:"Poursuite du développement gazier",en:"Continued gas infrastructure development"},d:{ar:"تواصل تطوير منشآت تمييع الغاز بأرزيو، ضمن مسار توسيع البنية الطاقوية الوطنية.",fr:"Poursuite du développement des installations de liquéfaction de gaz à Arzew, dans le cadre de l’expansion de l’infrastructure énergétique nationale.",en:"Development of gas liquefaction facilities in Arzew continued as part of the expansion of national energy infrastructure."},k:"أرزيو الغاز منشآت liquefaction gas"},
  {y:"2023",t:{ar:"ستون سنة في خدمة الجزائر",fr:"Soixante ans au service de l’Algérie",en:"Sixty years serving Algeria"},d:{ar:"احتفت سوناطراك بمرور ستين سنة على تأسيسها، مستحضرة مساراً من المحطات والتحديات والإنجازات منذ 1963.",fr:"SONATRACH a célébré soixante ans depuis sa création, retraçant les dates clés, défis et réalisations depuis 1963.",en:"SONATRACH marked sixty years since its founding, highlighting milestones, challenges and achievements since 1963."},k:"60 سنة ستون سنة ذكرى anniversary 60 years"}
 ];
 const W={
  ar:{eyebrow:"ANRSH KNOWLEDGE HUB · 2027",title:"المكتبة الذكية والذاكرة التاريخية",sub:"مساحة معرفية تحفظ تاريخ سوناطراك، وتجمع مقالات المجلة ومحطاتها الموثقة في مكان واحد.",search:"ابحث عن سنة أو محطة أو منشأة أو موضوع…",all:"كل الفترات",decades:["كل الفترات","1960–1969","1970–1979","1980–1989","1990–1999","2000–2009","2010–2019","2020–2029"],history:"ذاكرة سوناطراك · محطات موثقة",stories:"من أرشيف المجلة المنشور",source:"المصدر التاريخي الرسمي",note:"تعتمد هذه النسخة على محطات منشورة في وثائق سوناطراك الرسمية. ستُضاف بقية السنوات والوثائق والصور بعد التحقق والأرشفة.",privacy:"البحث محلي داخل هذه الصفحة؛ لا تُرسل كلمات البحث إلى خدمة خارجية.",empty:"لا توجد نتائج مطابقة. جرّب سنة أو كلمة أخرى.",year:"السنة",read:"افتح المقال",results:"نتيجة",origin:"وثيقة تاريخية",noArticles:"ستظهر هنا المقالات المنشورة ذات الصلة تلقائياً."},
  fr:{eyebrow:"ANRSH KNOWLEDGE HUB · 2027",title:"Bibliothèque intelligente et mémoire historique",sub:"Un espace de connaissance qui préserve l’histoire de SONATRACH et rassemble les articles et jalons documentés.",search:"Rechercher une année, un jalon, une installation…",all:"Toutes les périodes",decades:["Toutes les périodes","1960–1969","1970–1979","1980–1989","1990–1999","2000–2009","2010–2019","2020–2029"],history:"Mémoire de SONATRACH · Dates clés",stories:"Archives des articles publiés",source:"Source historique officielle",note:"Cette première version reprend les jalons publiés dans les documents officiels de SONATRACH. Les autres années, documents et images seront ajoutés après vérification.",privacy:"La recherche s’effectue localement dans cette page ; aucune requête n’est transmise à un service externe.",empty:"Aucun résultat. Essayez une autre année ou un autre mot.",year:"Année",read:"Lire l’article",results:"résultat(s)",origin:"Document historique",noArticles:"Les articles publiés correspondants apparaîtront ici automatiquement."},
  en:{eyebrow:"ANRSH KNOWLEDGE HUB · 2027",title:"Smart Library & Historical Memory",sub:"A knowledge space preserving SONATRACH history and bringing together magazine articles and documented milestones.",search:"Search a year, milestone, facility or topic…",all:"All periods",decades:["All periods","1960–1969","1970–1979","1980–1989","1990–1999","2000–2009","2010–2019","2020–2029"],history:"SONATRACH Memory · Verified milestones",stories:"Published magazine archive",source:"Official historical source",note:"This first edition uses milestones published in official SONATRACH documents. Further years, documents and images will be added after verification.",privacy:"Search runs locally on this page; queries are not sent to an external service.",empty:"No matching results. Try another year or keyword.",year:"Year",read:"Open article",results:"result(s)",origin:"Historical document",noArticles:"Related published articles will appear here automatically."}
 };
 const lang=()=>W[document.documentElement.lang]||W.ar;
 const txt=(el,s)=>{el.textContent=s;return el};
 const norm=s=>(s||"").toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[أإآ]/g,"ا");
 function articleItems(){
  return [...document.querySelectorAll("#liveArticles .article-card")].map((card,i)=>{
   const title=(card.querySelector(".article-title-button")?.textContent||card.querySelector("h2,h3")?.textContent||"").trim();
   const body=(card.innerText||"").trim();
   return title?{id:"article-"+i,title,body,card}:null;
  }).filter(Boolean);
 }
 function init(){
  const host=document.getElementById("library");
  if(!host||document.getElementById("anrsh-knowledge-hub"))return;
  const section=document.createElement("section");
  section.id="anrsh-knowledge-hub";
  section.className="anrsh-knowledge-hub";
  section.innerHTML='<div class="akh-heading"><div><span class="akh-eyebrow"></span><h3 class="akh-title"></h3><p class="akh-sub"></p></div><span class="akh-seal" aria-hidden="true">✦</span></div><div class="akh-search"><label class="akh-searchbox"><span aria-hidden="true">⌕</span><input type="search" autocomplete="off" aria-label="Knowledge search"></label><select class="akh-period" aria-label="Filter by decade"></select></div><p class="akh-privacy"></p><div class="akh-columns"><section class="akh-panel"><header><h4 class="akh-history-title"></h4><span class="akh-history-count"></span></header><div class="akh-timeline"></div></section><section class="akh-panel"><header><h4 class="akh-stories-title"></h4><span class="akh-story-count"></span></header><div class="akh-stories"></div></section></div><div class="akh-footer"><p class="akh-note"></p><a class="akh-source" href="https://sonatrach.com/ar/التعريف-بمجمع-سوناطراك/" target="_blank" rel="noopener noreferrer"></a><a class="akh-report" href="https://sonatrach.com/wp-content/uploads/2025/06/RA_2022_AR_Web.pdf" target="_blank" rel="noopener noreferrer">SONATRACH · 60 سنة في خدمة الجزائر (PDF)</a></div>';
  host.append(section);
  const input=section.querySelector("input"),select=section.querySelector("select");
  const timeline=section.querySelector(".akh-timeline"),stories=section.querySelector(".akh-stories");
  function render(){
   const w=lang(),q=norm(input.value.trim()),period=select.value;
   txt(section.querySelector(".akh-eyebrow"),w.eyebrow);txt(section.querySelector(".akh-title"),w.title);txt(section.querySelector(".akh-sub"),w.sub);
   input.placeholder=w.search;input.setAttribute("aria-label",w.search);
   select.replaceChildren(...w.decades.map((label,i)=>{const o=document.createElement("option");o.value=i===0?"all":String(1960+(i-1)*10);o.textContent=label;return o;}));
   select.value=period||"all";
   txt(section.querySelector(".akh-privacy"),w.privacy);txt(section.querySelector(".akh-history-title"),w.history);txt(section.querySelector(".akh-stories-title"),w.stories);
   txt(section.querySelector(".akh-note"),w.note);txt(section.querySelector(".akh-source"),w.source);
   const historical=DATA.filter(x=>(period==="all"||period===""||Number(x.y)>=Number(period)&&Number(x.y)<Number(period)+10)&&(!q||norm(x.y+" "+x.t.ar+" "+x.t.fr+" "+x.t.en+" "+x.d.ar+" "+x.d.fr+" "+x.d.en+" "+x.k).includes(q)));
   timeline.replaceChildren();
   historical.forEach(x=>{
    const card=document.createElement("article");card.className="akh-event";
    const year=document.createElement("span");year.className="akh-year";year.textContent=x.y;
    const content=document.createElement("div"),title=document.createElement("h5"),desc=document.createElement("p");
    title.textContent=x.t[document.documentElement.lang]||x.t.ar;desc.textContent=x.d[document.documentElement.lang]||x.d.ar;
    content.append(title,desc);card.append(year,content);timeline.append(card);
   });
   txt(section.querySelector(".akh-history-count"),historical.length+" "+w.results);
   const articles=articleItems().filter(a=>!q||norm(a.title+" "+a.body).includes(q));
   stories.replaceChildren();
   articles.slice(0,30).forEach(a=>{
    const row=document.createElement("article");row.className="akh-story";
    const title=document.createElement("strong");title.textContent=a.title;
    const excerpt=document.createElement("p");excerpt.textContent=a.body.replace(/\s+/g," ").slice(0,180);
    const open=document.createElement("button");open.type="button";open.textContent=w.read;open.addEventListener("click",()=>a.card.querySelector(".article-title-button")?.click());
    row.append(title,excerpt,open);stories.append(row);
   });
   if(!articles.length){const p=document.createElement("p");p.className="akh-empty";p.textContent=q?w.empty:w.noArticles;stories.append(p);}
   txt(section.querySelector(".akh-story-count"),articles.length+" "+w.results);
   if(!historical.length){const p=document.createElement("p");p.className="akh-empty";p.textContent=w.empty;timeline.append(p);}
  }
  input.addEventListener("input",render);select.addEventListener("change",render);
  new MutationObserver(()=>render()).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  const live=document.getElementById("liveArticles");
  if(live)new MutationObserver(()=>render()).observe(live,{childList:true,subtree:true});
  render();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();