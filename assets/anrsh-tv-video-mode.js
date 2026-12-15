(()=> {
 const init=()=>{
  const form=document.getElementById("videoEditorForm");
  if(!form||form.dataset.videoModeResetReady)return;
  const url=form.querySelector('[name="video_url"]');
  const file=form.querySelector('[name="video_file"]');
  const status=document.getElementById("videoUploadStatus");
  const hint=document.getElementById("anrshVideoModeHint");
  if(!url||!file)return;
  form.dataset.videoModeResetReady="1";
  url.addEventListener("input",()=>{
   if(url.value.trim()&&file.files&&file.files.length){
    file.value="";
    if(status)status.textContent="تم اختيار رابط ImageKit؛ أُلغي اختيار ملف الهاتف حتى لا يبدأ رفع نسخة ثانية.";
   }
   if(hint)hint.textContent=url.value.trim()?"وضع النشر الحالي: رابط ImageKit. اترك خانة ملف الهاتف فارغة؛ سيُسجّل الفيديو الموجود دون إعادة رفعه.":"اختر طريقة واحدة فقط: رابط ImageKit أو ملف من الهاتف.";
  });
  file.addEventListener("change",()=>{
   if(file.files&&file.files.length){
    url.value="";
    if(status)status.textContent="تم اختيار ملف من الهاتف؛ أُفرغ رابط ImageKit وسيُرفع الملف مرة واحدة.";
    if(hint)hint.textContent="وضع النشر الحالي: رفع ملف من الهاتف. تأكد من أن حجمه لا يتجاوز 50 ميغابايت.";
   }
  });
  form.addEventListener("reset",()=>{
   if(hint)hint.textContent="اختر طريقة واحدة فقط: إما رابط فيديو موجود في ImageKit دون إعادة رفعه، أو ملف من الهاتف حتى 50 ميغابايت.";
  });
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
 else init();
})();
