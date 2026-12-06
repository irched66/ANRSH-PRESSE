/* ANRSH PRESSE — Smart Discovery Layer 2027
   Non-destructive: reads published cards already rendered by the magazine.
   It never edits, deletes, or replaces articles, media, or database records. */
(() => {
  "use strict";
  if (window.__ANRSH_SMART_DISCOVERY_2027__) return;
  window.__ANRSH_SMART_DISCOVERY_2027__ = true;

  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const style = document.createElement("style");
  style.id = "anrsh-smart-discovery-style";
  style.textContent = `
    .anrsh-daily-desk{margin:22px auto 28px;max-width:1160px;padding:0 5%;font-family:Tahoma,Arial,sans-serif}
    .anrsh-desk-shell{position:relative;overflow:hidden;border:1px solid #f28c28;border-radius:18px;padding:clamp(18px,3vw,30px);color:#fff;background:radial-gradient(circle at 90% 0%,#f28c2830,transparent 34%),linear-gradient(125deg,#102b42,#17324d 62%,#24465c);box-shadow:0 14px 34px #102b4228}
    .anrsh-desk-kicker{color:#ffbd72;font-size:12px;font-weight:800;letter-spacing:1.4px}
    .anrsh-desk-head{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}
    .anrsh-desk-head h2{font-size:clamp(21px,3vw,29px);margin:5px 0;color:#fff}
    .anrsh-desk-head p{margin:0;color:#d8e2e9;font-size:13px}
    .anrsh-desk-count{border:1px solid #f28c2888;border-radius:30px;padding:7px 13px;color:#ffbd72;font-weight:700;font-size:12px}
    .anrsh-desk-feature{margin-top:18px;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:16px;background:#ffffff0d;border:1px solid #ffffff25;border-radius:13px;padding:16px}
    .anrsh-desk-feature small{color:#ffbd72;font-weight:700}
    .anrsh-desk-feature h3{margin:5px 0;color:#fff;font-size:clamp(18px,2.5vw,24px);line-height:1.5}
    .anrsh-desk-feature p{margin:0;color:#d8e2e9;font-size:13px;line-height:1.8}
    .anrsh-desk-open{border:0;border-radius:9px;padding:11px 16px;background:#f28c28;color:#17324d;font-weight:800;cursor:pointer;white-space:nowrap}
    .anrsh-desk-open:hover{filter:brightness(1.08);transform:translateY(-1px)}
    .anrsh-desk-links{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
    .anrsh-desk-links a{border:1px solid #ffffff38;border-radius:30px;padding:7px 12px;color:#fff;font-size:12px}
    .anrsh-desk-links a:hover{background:#ffffff18}
    .anrsh-reading-progress{position:fixed;z-index:10020;top:0;left:0;width:100%;height:3px;background:#17324d22;pointer-events:none}
    .anrsh-reading-progress span{display:block;height:100%;width:0;background:linear-gradient(90deg,#f28c28,#ffbd72);transition:width .08s linear}
    @media(max-width:600px){.anrsh-desk-feature{grid-template-columns:1fr}.anrsh-desk-open{width:100%}.anrsh-desk-count{display:none}}
    @media(prefers-reduced-motion:reduce){.anrsh-desk-open{transition:none}}
  `;
  document.head.appendChild(style);

  const progress = document.createElement("div");
  progress.className = "anrsh-reading-progress";
  progress.setAttribute("aria-hidden","true");
  progress.innerHTML = "<span></span>";
  document.body.appendChild(progress);
  const progressFill = $("span", progress);

  function visibleCards(){
    return $$(".article-card").filter(card => {
      const title = $(".article-title-button",card);
      return title && title.textContent.trim() && card.getClientRects().length;
    });
  }
  function textOf(card, selector){
    const node=$(selector,card);
    return node ? node.textContent.trim().replace(/\s+/g," ") : "";
  }
  function openCard(card){
    const btn=$(".article-title-button",card);
    if(btn) btn.click();
    else card.scrollIntoView({behavior:"smooth",block:"center"});
  }
  function makeDesk(){
    if($(".anrsh-daily-desk")) return;
    const section=document.createElement("section");
    section.className="anrsh-daily-desk";
    section.setAttribute("aria-label","مختارات المجلة اليومية");
    section.innerHTML=`
      <div class="anrsh-desk-shell">
        <div class="anrsh-desk-head">
          <div><div class="anrsh-desk-kicker" data-i18n="kicker">ANRSH • SMART EDITION 2027</div>
          <h2 data-i18n="heading">اكتشف جديد مجلتك اليوم</h2>
          <p data-i18n="sub">مختارات ذكية من المقالات المنشورة في المجلة</p></div>
          <div class="anrsh-desk-count" aria-live="polite">—</div>
        </div>
        <div class="anrsh-desk-feature">
          <div><small data-i18n="pick">اختيار اليوم</small><h3>...</h3><p></p></div>
          <button class="anrsh-desk-open" type="button" data-i18n="read">اقرأ المقال</button>
        </div>
        <div class="anrsh-desk-links">
          <a href="#news" data-i18n="news">آخر الأخبار</a>
          <a href="#memory" data-i18n="memory">ذاكرة سوناطراك</a>
          <a href="#library" data-i18n="library">المكتبة الذكية</a>
          <a href="#president" data-i18n="president">كلمة الرئيس</a>
        </div>
      </div>`;
    const target=$("#news") || $("#sections") || $(".wrap");
    if(target) target.parentNode.insertBefore(section,target);
  }
  const translations={
    ar:{kicker:"ANRSH • SMART EDITION 2027",heading:"اكتشف جديد مجلتك اليوم",sub:"مختارات ذكية من المقالات المنشورة في المجلة",pick:"اختيار اليوم",read:"اقرأ المقال",news:"آخر الأخبار",memory:"ذاكرة سوناطراك",library:"المكتبة الذكية",president:"كلمة الرئيس",count:n=>n+" مقال منشور"},
    fr:{kicker:"ANRSH • ÉDITION INTELLIGENTE 2027",heading:"Découvrez votre sélection du jour",sub:"Une sélection issue des articles déjà publiés",pick:"À la une aujourd’hui",read:"Lire l’article",news:"Actualités",memory:"Mémoire de Sonatrach",library:"Bibliothèque intelligente",president:"Message du président",count:n=>n+" articles publiés"},
    en:{kicker:"ANRSH • SMART EDITION 2027",heading:"Discover today's magazine picks",sub:"A smart selection from articles already published",pick:"Today's highlight",read:"Read article",news:"Latest news",memory:"Sonatrach history",library:"Smart library",president:"President's message",count:n=>n+" published articles"}
  };
  function lang(){return (document.documentElement.lang||"ar").slice(0,2).toLowerCase();}
  let selected=null;
  function refresh(){
    makeDesk();
    const cards=visibleCards();
    const desk=$(".anrsh-daily-desk");
    if(!desk)return;
    const t=translations[lang()]||translations.ar;
    $$("[data-i18n]",desk).forEach(el=>{const key=el.dataset.i18n;if(t[key])el.textContent=t[key];});
    $(".anrsh-desk-count",desk).textContent=t.count(cards.length);
    if(!cards.length){
      $(".anrsh-desk-feature h3",desk).textContent=lang()==="fr"?"Les nouveaux articles apparaîtront ici après publication":lang()==="en"?"New articles will appear here after publication":"ستظهر المقالات الجديدة هنا بعد نشرها";
      $(".anrsh-desk-feature p",desk).textContent="";
      $(".anrsh-desk-open",desk).disabled=true;
      return;
    }
    $(".anrsh-desk-open",desk).disabled=false;
    const day=Math.floor(Date.now()/86400000);
    selected=cards[day%cards.length];
    const title=textOf(selected,".article-title-button");
    const excerpt=textOf(selected,".article-excerpt");
    const category=textOf(selected,".label") || (lang()==="fr"?"Magazine ANRSH":lang()==="en"?"ANRSH Magazine":"مجلة ANRSH");
    $(".anrsh-desk-feature small",desk).textContent=category+" • "+t.pick;
    $(".anrsh-desk-feature h3",desk).textContent=title;
    $(".anrsh-desk-feature p",desk).textContent=excerpt.slice(0,210);
    $(".anrsh-desk-open",desk).onclick=()=>openCard(selected);
  }
  function updateProgress(){
    const page=$(".article-reading-page.show");
    if(!page){progress.style.opacity="0";return;}
    progress.style.opacity="1";
    const max=page.scrollHeight-page.clientHeight;
    const pct=max>0?Math.min(100,Math.max(0,page.scrollTop/max*100)):100;
    progressFill.style.width=pct+"%";
  }
  window.addEventListener("scroll",updateProgress,{passive:true});
  document.addEventListener("scroll",updateProgress,true);
  document.addEventListener("click",e=>{
    if(e.target.closest(".article-title-button,.article-arrow,.article-back"))setTimeout(updateProgress,80);
    if(e.target.closest(".langs button,.mast-langs button"))setTimeout(refresh,100);
  });
  // Do not observe the whole document: refresh() updates this widget's own text,
  // which would retrigger a document-wide observer and can lock up mobile browsers.
  // Refresh at predictable lifecycle points and when the reader changes language.
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",refresh,{once:true});else refresh();
  window.addEventListener("load",refresh,{once:true});
  window.addEventListener("anrsh:articles-updated",refresh);
  window.addEventListener("anrsh:magazine-ready",refresh);
  [900,2400,5200].forEach(ms=>setTimeout(refresh,ms));
})();
