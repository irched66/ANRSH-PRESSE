/* ANRSH PRESSE — safe reader enhancements; does not touch editorial data or APIs */
(()=> {
  "use strict";
  const start=()=>{
    if(document.getElementById("anrsh-reading-progress"))return;
    const progress=document.createElement("div");
    progress.id="anrsh-reading-progress";
    progress.setAttribute("role","progressbar");
    progress.setAttribute("aria-label","تقدم القراءة");
    progress.setAttribute("aria-valuemin","0");
    progress.setAttribute("aria-valuemax","100");
    const fill=document.createElement("span");
    progress.appendChild(fill);
    document.body.appendChild(progress);

    const top=document.createElement("button");
    top.id="anrsh-back-top";
    top.type="button";
    top.textContent="↑";
    top.setAttribute("aria-label","العودة إلى أعلى الصفحة");
    top.title="العودة إلى أعلى الصفحة";
    document.body.appendChild(top);
    top.addEventListener("click",()=>window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}));

    const toast=document.createElement("div");
    toast.id="anrsh-modern-toast";
    toast.setAttribute("role","status");
    toast.setAttribute("aria-live","polite");
    document.body.appendChild(toast);
    let toastTimer=0;
    const notify=(message)=>{
      toast.textContent=message;
      toast.classList.add("show");
      window.clearTimeout(toastTimer);
      toastTimer=window.setTimeout(()=>toast.classList.remove("show"),2600);
    };

    let scheduled=false;
    const update=()=>{
      scheduled=false;
      const root=document.documentElement;
      const max=Math.max(1,root.scrollHeight-window.innerHeight);
      const value=Math.max(0,Math.min(100,(window.scrollY/max)*100));
      fill.style.width=value+"%";
      progress.setAttribute("aria-valuenow",String(Math.round(value)));
      top.classList.toggle("is-visible",window.scrollY>420);
    };
    const onScroll=()=>{
      if(!scheduled){scheduled=true;window.requestAnimationFrame(update);}
    };
    window.addEventListener("scroll",onScroll,{passive:true});
    window.addEventListener("resize",onScroll,{passive:true});
    update();

    const reader=document.getElementById("articleReadingPage");
    const content=document.querySelector("#articleReadingPage .article-reading-content");
    const addShare=()=>{
      const target=document.querySelector("#articleReadingPage .article-reading-content");
      if(!target||target.querySelector(".anrsh-share-article"))return;
      const button=document.createElement("button");
      button.type="button";
      button.className="anrsh-share-article";
      button.textContent="↗ مشاركة المقال";
      button.addEventListener("click",async()=>{
        const title=(document.getElementById("articleHeroTitle")?.textContent||document.title).trim();
        const url=window.location.href;
        const shareData={title,text:title+" — ANRSH PRESSE",url};
        try{
          if(navigator.share){await navigator.share(shareData);}
          else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);notify("تم نسخ رابط المجلة للمشاركة");}
          else{notify("يمكنك نسخ رابط الصفحة من شريط العنوان");}
        }catch(error){
          if(error?.name!=="AbortError")notify("تعذرت المشاركة الآن، حاول نسخ الرابط");
        }
      });
      target.appendChild(button);
    };
    if(reader){
      const observer=new MutationObserver(()=>{
        if(reader.classList.contains("show"))addShare();
      });
      observer.observe(reader,{attributes:true,attributeFilter:["class"]});
      if(reader.classList.contains("show"))addShare();
    }
    window.addEventListener("pageshow",update,{once:true});
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});
  else start();
})();
