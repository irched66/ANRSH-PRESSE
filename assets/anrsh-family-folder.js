/* ANRSH PRESSE — Sonatrach family guidance folder */
(() => {
  "use strict";
  const init = () => {
    const section = document.getElementById("sonatrach-retirees");
    if (!section || document.getElementById("anrsh-family-folder")) return;
    const copy = {
      ar: {
        title: "فضاء توجيهي لخدمة أسرة سوناطراك",
        sub: "دليل عملي للتواصل مع مصالح الشؤون الاجتماعية والخدمات",
        intro: "يهدف هذا الدليل إلى تسهيل التواصل مع مصالح الشؤون الاجتماعية. يُرجى الاتصال مسبقاً للتأكد من الاختصاص ومواعيد الاستقبال، وعدم التنقل قبل تأكيد العنوان ورقم الهاتف.",
        open: "فتح الدليل",
        close: "العودة إلى المجلة",
        note: "اختر الموضوع الذي يهمك من داخل الدليل. تُعرض بيانات الاتصال المتاحة كما وردت في مصادرها، ويُنصح بالتحقق منها قبل التنقل."
      },
      fr: {
        title: "Espace d’orientation au service de la famille SONATRACH",
        sub: "Guide pratique pour contacter les services des affaires sociales",
        intro: "Ce guide vise à faciliter les échanges avec les services des affaires sociales. Veuillez appeler à l’avance pour confirmer la compétence du service et les horaires d’accueil. Ne vous déplacez pas avant d’avoir confirmé l’adresse et le numéro de téléphone.",
        open: "Ouvrir le guide",
        close: "Retour au magazine",
        note: "Choisissez le sujet souhaité dans le guide. Les coordonnées disponibles sont présentées selon leurs sources ; veuillez les vérifier avant tout déplacement."
      },
      en: {
        title: "Guidance space serving the SONATRACH family",
        sub: "A practical guide to contacting Social Affairs services",
        intro: "This guide is intended to make it easier to contact Social Affairs services. Please call in advance to confirm the relevant office and reception hours. Do not travel before confirming the address and phone number.",
        open: "Open the guide",
        close: "Back to the magazine",
        note: "Choose the topic you need inside the guide. Available contact details are shown with their sources; please verify them before travelling."
      }
    };
    const lang = () => {
      const value = (document.documentElement.lang || "ar").slice(0,2).toLowerCase();
      return copy[value] ? value : "ar";
    };
    const folder = document.createElement("section");
    folder.id = "anrsh-family-folder";
    folder.className = "section";
    folder.setAttribute("aria-label", "Sonatrach family guidance folder");
    folder.innerHTML = `
      <button type="button" class="aff-tile" aria-haspopup="dialog" aria-controls="anrsh-family-dialog">
        <span class="aff-logo-wrap"><img src="https://commons.wikimedia.org/wiki/Special:Redirect/file/Sonatrach1.svg" alt="SONATRACH" loading="lazy"></span>
        <span class="aff-copy"><strong data-aff-title></strong><small data-aff-sub></small><em data-aff-open></em></span>
        <span class="aff-folder-icon" aria-hidden="true">📁</span>
      </button>`;
    const dialog = document.createElement("div");
    dialog.id = "anrsh-family-dialog";
    dialog.className = "aff-dialog";
    dialog.hidden = true;
    dialog.setAttribute("role","dialog");
    dialog.setAttribute("aria-modal","true");
    dialog.setAttribute("aria-labelledby","aff-dialog-title");
    dialog.innerHTML = `
      <div class="aff-dialog-shell">
        <header class="aff-dialog-head">
          <div class="aff-dialog-brand"><img src="https://commons.wikimedia.org/wiki/Special:Redirect/file/Sonatrach1.svg" alt="SONATRACH"><div><strong id="aff-dialog-title" data-aff-title></strong><small data-aff-sub></small></div></div>
          <button type="button" class="aff-close" data-aff-close></button>
        </header>
        <p class="aff-intro" data-aff-intro></p>
        <p class="aff-note" data-aff-note></p>
        <div class="aff-content"></div>
      </div>`;
    const style = document.createElement("style");
    style.id = "anrsh-family-folder-style";
    style.textContent = `
      #anrsh-family-folder{margin:24px auto}
      .aff-tile{width:100%;display:flex;align-items:center;gap:18px;text-align:start;padding:20px;border:1px solid #f28c28;border-radius:16px;background:linear-gradient(120deg,#102b42,#17324d 70%,#24465c);color:#fff;box-shadow:0 12px 30px #102b4230;cursor:pointer}
      .aff-tile:hover{transform:translateY(-2px);box-shadow:0 16px 34px #102b4240}
      .aff-logo-wrap{width:82px;height:82px;flex:none;background:#fff;border-radius:13px;padding:8px;display:grid;place-items:center}
      .aff-logo-wrap img{max-width:100%;max-height:100%;object-fit:contain}
      .aff-copy{display:flex;flex:1;flex-direction:column;gap:5px}
      .aff-copy strong{font-size:clamp(19px,3vw,26px);color:#fff}
      .aff-copy small{font-size:13px;color:#d8e2e9}
      .aff-copy em{font-style:normal;color:#ffbd72;font-weight:700;font-size:13px;margin-top:4px}
      .aff-folder-icon{font-size:36px}
      .aff-dialog{position:fixed;inset:0;z-index:2147482000;background:rgba(5,18,29,.88);overflow:auto;padding:14px}
      .aff-dialog[hidden]{display:none}
      .aff-dialog-shell{max-width:1120px;margin:10px auto 28px;background:#f7f5ef;border:1px solid #f28c28;border-radius:16px;overflow:hidden;box-shadow:0 18px 55px #0006}
      .aff-dialog-head{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:16px 20px;background:#17324d;color:#fff;border-bottom:3px solid #f28c28}
      .aff-dialog-brand{display:flex;align-items:center;gap:14px}
      .aff-dialog-brand img{width:58px;height:58px;object-fit:contain;background:#fff;border-radius:9px;padding:5px}
      .aff-dialog-brand div{display:flex;flex-direction:column;gap:4px}
      .aff-dialog-brand strong{font-size:clamp(17px,3vw,23px);color:#fff}
      .aff-dialog-brand small{font-size:12px;color:#ffbd72}
      .aff-close{border:1px solid #f28c28;background:#f28c28;color:#17324d;border-radius:9px;padding:10px 14px;font:700 14px Tahoma,Arial,sans-serif;cursor:pointer}
      .aff-intro{margin:18px 20px 8px;padding:14px 16px;background:#fff;border-right:4px solid #f28c28;border-radius:8px;color:#263c4b;line-height:1.9}
      .aff-note{margin:0 20px 18px;color:#526575;font-size:13px}
      .aff-content{padding:0 20px 20px}
      .aff-content #sonatrach-retirees{margin:0}
      .aff-content #sonatrach-retirees>.head{display:none}
      .aff-content #sonatrach-retirees .feature-grid{margin-top:0}
      body.aff-dialog-open{overflow:hidden}
      @media(max-width:600px){.aff-tile{padding:14px;gap:11px}.aff-logo-wrap{width:60px;height:60px}.aff-folder-icon{font-size:27px}.aff-dialog{padding:6px}.aff-dialog-head{padding:12px}.aff-dialog-brand img{width:45px;height:45px}.aff-intro{margin:12px;padding:12px}.aff-note{margin:0 12px 12px}.aff-content{padding:0 10px 12px}}
      body.night .aff-dialog-shell{background:#142534}
      body.night .aff-intro{background:#1b2b3b;color:#e7eee8}
      body.night .aff-note{color:#d8e2e9}
    `;
    document.head.appendChild(style);
    section.parentNode.insertBefore(folder, section);
    dialog.querySelector(".aff-content").appendChild(section);
    document.body.appendChild(dialog);
    const setLanguage = () => {
      const c = copy[lang()];
      folder.querySelector("[data-aff-title]").textContent = c.title;
      folder.querySelector("[data-aff-sub]").textContent = c.sub;
      folder.querySelector("[data-aff-open]").textContent = c.open;
      dialog.querySelectorAll("[data-aff-title]").forEach(el => el.textContent = c.title);
      dialog.querySelectorAll("[data-aff-sub]").forEach(el => el.textContent = c.sub);
      dialog.querySelector("[data-aff-intro]").textContent = c.intro;
      dialog.querySelector("[data-aff-note]").textContent = c.note;
      dialog.querySelector("[data-aff-close]").textContent = c.close;
      dialog.dir = lang() === "ar" ? "rtl" : "ltr";
    };
    const open = () => {
      setLanguage();
      dialog.hidden = false;
      document.body.classList.add("aff-dialog-open");
      dialog.querySelector("[data-aff-close]").focus();
    };
    const close = () => {
      dialog.hidden = true;
      document.body.classList.remove("aff-dialog-open");
      folder.querySelector("button").focus();
    };
    folder.querySelector("button").addEventListener("click", open);
    dialog.querySelector("[data-aff-close]").addEventListener("click", close);
    dialog.addEventListener("click", e => { if(e.target === dialog) close(); });
    document.addEventListener("keydown", e => { if(e.key === "Escape" && !dialog.hidden) close(); });
    document.querySelectorAll('a[href="#sonatrach-retirees"]').forEach(a => a.addEventListener("click", e => {e.preventDefault();open();}));
    const observer = new MutationObserver(setLanguage);
    observer.observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
    setLanguage();
  };
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
