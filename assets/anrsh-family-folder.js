/* ANRSH PRESSE — Sonatrach regional offices directory folder */
(() => {
  "use strict";
  const init = () => {
    const section = document.getElementById("social-offices");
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
      .mip-entry{margin:0 0 18px}
      .mip-entry-button{width:100%;display:flex;align-items:center;gap:15px;padding:14px 17px;border:1px solid #e5a52d;border-radius:14px;background:linear-gradient(115deg,#fff8e6,#fff);color:#24384a;text-align:start;cursor:pointer;box-shadow:0 5px 18px #0000000d}
      .mip-logo{width:70px;height:70px;flex:none;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#fff7a6 0,#ffc42b 35%,#ff7b00 68%,#d9270b 100%);border:3px solid #d9a52b;box-shadow:inset 0 0 0 3px #ffe27a,0 2px 6px #0002}
      .mip-logo img{width:100%;height:100%;object-fit:contain;border-radius:50%}
      .mip-entry-copy{display:flex;flex:1;flex-direction:column;gap:5px}
      .mip-entry-copy strong{font-size:clamp(16px,2.7vw,21px);color:#24384a}
      .mip-entry-copy small{font-size:12px;color:#647483}
      .mip-entry-copy em{font-style:normal;color:#b56a08;font-weight:700;font-size:12px}
      .mip-folder{font-size:30px}
      .mip-regions-title{margin:18px 0 10px;color:#17324d;font-size:17px}
      .mip-regions-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
      .mip-region{background:#fff;border:1px solid #ead9bd;border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:5px}
      .mip-region b{color:#24384a;font-size:14px}.mip-region small{color:#7b8790;font-size:11px}
      .mip-facilities{background:#fff;border:1px solid #ead9bd;border-radius:10px;padding:14px 30px;line-height:2;color:#34495a}
      @media(max-width:600px){.mip-regions-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
      body.night .mip-region,body.night .mip-facilities{background:#1b2b3b;color:#e7eee8}
      body.night .mip-region b,body.night .mip-regions-title{color:#f1f4f6}
      .mip-directory{padding:12px 0 18px}
      .mip-directory[hidden]{display:none}
      .mip-directory-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 14px}
      .mip-directory-head h3{margin:0;color:#17324d;font-size:clamp(17px,3vw,23px)}
      .mip-back{border:1px solid #e5a52d;border-radius:8px;background:#fff3d8;color:#68430c;padding:9px 12px;font-weight:700;cursor:pointer}
      .mip-office-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
      .mip-small-note{font-size:12px;color:#8a6b3c;background:#fff8e9;padding:8px;border-radius:7px}
      @media(max-width:650px){.mip-office-list{grid-template-columns:1fr}}
      .mip-office-card{background:#fff;border:1px solid #ead9bd;border-inline-start:5px solid #f28c28;border-radius:12px;padding:16px;line-height:1.9;color:#263c4b}
      .mip-office-card h4{margin:8px 0;color:#17324d;font-size:18px}
      .mip-office-card p{margin:5px 0}
      .mip-tag{display:inline-block;padding:4px 10px;border-radius:20px;background:#fff1cc;color:#86550a;font-size:12px;font-weight:700}
      .mip-source,.mip-site{display:inline-block;margin-top:10px;color:#9b5a00;font-weight:700;text-decoration:underline}
      .mip-disclaimer{padding:13px 15px;background:#fff7e9;border-radius:9px;border-inline-start:4px solid #e4a22b;color:#5e5548;line-height:1.8;font-size:13px}
      body.night .mip-entry-button,body.night .mip-office-card{background:#1b2b3b;color:#e7eee8}
      body.night .mip-entry-copy strong,body.night .mip-directory-head h3,body.night .mip-office-card h4{color:#f1f4f6}
      body.night .mip-disclaimer{background:#263442;color:#e7eee8}
      .aff-content #social-offices{margin:0}
      .aff-content #social-offices>.head{display:none}
      .aff-content #social-offices .feature-grid{margin-top:0}
      body.aff-dialog-open{overflow:hidden}
      @media(max-width:600px){.aff-tile{padding:14px;gap:11px}.aff-logo-wrap{width:60px;height:60px}.aff-folder-icon{font-size:27px}.aff-dialog{padding:6px}.aff-dialog-head{padding:12px}.aff-dialog-brand img{width:45px;height:45px}.aff-intro{margin:12px;padding:12px}.aff-note{margin:0 12px 12px}.aff-content{padding:0 10px 12px}}
      body.night .aff-dialog-shell{background:#142534}
      body.night .aff-intro{background:#1b2b3b;color:#e7eee8}
      body.night .aff-note{color:#d8e2e9}
    `;
    document.head.appendChild(style);
    section.parentNode.insertBefore(folder, section);
    const content = dialog.querySelector(".aff-content");
    const mipEntry = document.createElement("div");
    mipEntry.className = "mip-entry";
    mipEntry.innerHTML = `
      <button type="button" class="mip-entry-button" aria-expanded="false">
        <span class="mip-logo"><img src="https://mip.dz/wp-content/uploads/2020/12/LOGO-MIP-104x95.png" alt="شعار تعاضدية صناعة البترول M.I.P." loading="lazy"></span>
        <span class="mip-entry-copy"><strong data-mip-title>التعاضدية عمال المحروقات MIP</strong><small data-mip-sub>عناوين تهمك عبر ربوع الوطن</small><em data-mip-open>اضغط لفتح المجلد</em></span>
        <span class="mip-folder" aria-hidden="true">📁</span>
      </button>
      <div class="mip-directory" hidden>
        <div class="mip-directory-head"><h3 data-mip-heading>دليل التعاضدية عمال المحروقات MIP — عناوين تهمك</h3><button type="button" class="mip-back" data-mip-back>العودة إلى الأدلة</button></div>
        <article class="mip-office-card">
          <span class="mip-tag" data-mip-central>المقر الاجتماعي المركزي</span>
          <h4>المديرية العامة – الأبيار، الجزائر العاصمة</h4>
          <p>43 شارع لويس روجي، فري فالون، الأبيار، الجزائر العاصمة.</p>
          <p><b data-mip-phone>الهاتف</b>: <a href="tel:+21323385341">023 38 53 41</a></p>
          <p><b data-mip-email>البريد الإلكتروني</b>: <a href="mailto:contact@mip.dz">contact@mip.dz</a></p>
          <p><b data-mip-fax>الفاكس</b>: 023 38 53 41</p>
          <a href="https://mip.dz/siege-social/" target="_blank" rel="noopener noreferrer" class="mip-source">المصدر الرسمي – MIP</a>
        </article>
        <h4 class="mip-regions-title">المقرات المركزية – الجزائر العاصمة</h4>
        <div class="mip-office-list">
          <article class="mip-office-card"><span class="mip-tag">المقر الاجتماعي والمديرية العامة</span><h4>الأبيار – الجزائر العاصمة</h4><p>43 شارع لويس روجي، فري فالون، الأبيار، الجزائر العاصمة.</p><p><b>الهاتف / الفاكس:</b> <a href="tel:+21323385341">023 38 53 41</a></p><p><b>البريد الإلكتروني:</b> <a href="mailto:contact@mip.dz">contact@mip.dz</a></p><a href="https://mip.dz/siege-social/" target="_blank" rel="noopener noreferrer" class="mip-source">صفحة المقر الرسمية</a></article>
          <article class="mip-office-card"><span class="mip-tag">مديرية الشؤون الاجتماعية – ناحية العاصمة</span><h4>ساحة أول ماي – الجزائر العاصمة</h4><p>06 شارع أحمد غرمول، قرب قاعة حرشة، الجزائر العاصمة.</p><p><b>فرع المحمدية:</b> رقم 02، حلوسي عمار، المحمدية، الجزائر العاصمة.</p><p class="mip-small-note">العنوانان واردان في المعلومات المرفقة، ويُنصح بتأكيدهما هاتفياً قبل التنقل.</p></article>
          <article class="mip-office-card"><span class="mip-tag">مديرية النظام التكميلي للمعاشات</span><h4>الشراقة – الجزائر العاصمة</h4><p>قطعة أرض رقم 45، قاوش-2، الشراقة، الجزائر العاصمة.</p><p class="mip-small-note">العنوان وارد في المعلومات المرفقة ويحتاج إلى تأكيد مباشر من التعاضدية.</p></article>
        </div>
        <h4 class="mip-regions-title">النواحي الجهوية الست عبر ربوع الوطن</h4>
        <div class="mip-office-list">
          <article class="mip-office-card"><span class="mip-tag">ناحية حاسي مسعود – ورقلة</span><h4>حاسي مسعود</h4><p>تعاونية الوفاق، حي 442 مسكن، حاسي مسعود، ورقلة.</p><p><b>هاتف / فاكس:</b> <a href="tel:+21329782025">029 78 20 25</a> / <a href="tel:+21329782026">029 78 20 26</a></p><p><b>البريد:</b> <a href="mailto:miphmd@gmail.com">miphmd@gmail.com</a></p></article>
          <article class="mip-office-card"><span class="mip-tag">ناحية الأغواط</span><h4>الأغواط</h4><p>حي 100 مسكن الوئام، محافير، ص.ب 5379، الأغواط.</p><p><b>الهاتف:</b> <a href="tel:+21329113171">029 11 31 71</a></p><p><b>البريد:</b> <a href="mailto:mipregionlaghouat@hotmail.fr">mipregionlaghouat@hotmail.fr</a></p></article>
          <article class="mip-office-card"><span class="mip-tag">ناحية وهران – بطيوة</span><h4>بطيوة، ولاية وهران</h4><p>منطقة المقرات رقم 03، فيلا مستقلة COGIZ، بطيوة، وهران.</p><p><b>هاتف / فاكس:</b> <a href="tel:+21341693012">041 69 30 12</a> / <a href="tel:+21341693139">041 69 31 39</a></p><p><b>البريد:</b> <a href="mailto:miporan31@gmail.com">miporan31@gmail.com</a></p></article>
          <article class="mip-office-card"><span class="mip-tag">ناحية سكيكدة</span><h4>سكيكدة</h4><p>حي بني مالك، مقابل قوس قزح، سكيكدة.</p><p><b>الهاتف:</b> <a href="tel:+21338763972">038 76 39 72</a></p><p><b>البريد:</b> <a href="mailto:mipskikda@yahoo.fr">mipskikda@yahoo.fr</a></p></article>
          <article class="mip-office-card"><span class="mip-tag">ناحية بجاية</span><h4>بجاية</h4><p>حي 300 مسكن إحدادن، عمارة 11، رقم 281، ص.ب 60 ص، بجاية.</p><p><b>هاتف / فاكس:</b> <a href="tel:+21334119082">034 11 90 82</a> / <a href="tel:+21334119202">034 11 92 02</a></p><p><b>البريد:</b> <a href="mailto:bejaiamip@yahoo.fr">bejaiamip@yahoo.fr</a></p></article>
          <article class="mip-office-card"><span class="mip-tag">ناحية الجزائر العاصمة</span><h4>المحمدية – الجزائر العاصمة</h4><p>رقم 02، حلوسي عمار، المحمدية، الجزائر العاصمة.</p><p><b>الهاتف والبريد:</b> غير منشورين في البيانات المتاحة.</p></article>
        </div>
        <h4 class="mip-regions-title">المراكز الطبية والاجتماعية ومراكز التشخيص</h4>
        <ul class="mip-facilities">
          <li>المركز الطبي الاجتماعي ومركز طب العمل – المحمدية، الجزائر العاصمة.</li>
          <li>المركز الطبي الاجتماعي – بطيوة، ولاية وهران.</li>
          <li>مركز التشخيص الطبي المتخصص – وهران.</li>
          <li>المركز الطبي الاجتماعي – ولاية سكيكدة.</li>
          <li>مراكز طبية – ورقلة وحاسي مسعود.</li>
          <li>مراكز تشخيص طبي – الجزائر العاصمة وورقلة ووهران.</li>
        </ul>
        <p class="mip-disclaimer">ملاحظة تحريرية: عناوين النواحي الجهوية الست مأخوذة من دليل M.I.P. الرسمي. أرقام الهواتف والبريد الإلكتروني الإضافية أعلاه من المعلومات المرفقة وتحتاج إلى تأكيد من التعاضدية قبل اعتمادها نهائياً. قد يتغير التقسيم الجغرافي حسب مكان إقامة المنخرط؛ يرجى الاتصال قبل التنقل.</p>
        <a class="mip-source" href="https://mip.dz/les-06-regions-de-proximite-les-centres-medicaux-sociaux/" target="_blank" rel="noopener noreferrer">المصدر الرسمي – النواحي الجهوية والمراكز الطبية والاجتماعية</a>
        <a class="mip-site" href="https://mip.dz/" target="_blank" rel="noopener noreferrer">الموقع الرسمي للتعاضدية: mip.dz</a>
      </div>`;
    section.parentNode.insertBefore(mipEntry, section);
    content.appendChild(section);
    const mipButton = mipEntry.querySelector(".mip-entry-button");
    const mipDirectory = mipEntry.querySelector(".mip-directory");
    const mipBack = mipEntry.querySelector("[data-mip-back]");
    mipButton.addEventListener("click", () => {
      section.hidden = true;
      mipDirectory.hidden = false;
      mipButton.setAttribute("aria-expanded","true");
      mipDirectory.scrollIntoView({behavior:"smooth",block:"start"});
    });
    mipBack.addEventListener("click", () => {
      mipDirectory.hidden = true;
      section.hidden = false;
      mipButton.setAttribute("aria-expanded","false");
      mipButton.focus();
    });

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
    document.querySelectorAll('a[href="#social-offices"]').forEach(a => a.addEventListener("click", e => {e.preventDefault();open();}));
    const observer = new MutationObserver(setLanguage);
    observer.observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
    setLanguage();
  };
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
