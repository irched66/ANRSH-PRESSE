/* ANRSH MAGAZINE 2027 — live Algeria clock and date. */
(() => {
  "use strict";
  const mount = () => {
    if (document.getElementById("anrsh-live-clock")) return;
    const topBar = document.querySelector(".top");
    if (!topBar) return;
    const panel = document.createElement("section");
    panel.id = "anrsh-live-clock";
    panel.className = "anrsh-live-clock";
    panel.setAttribute("aria-label", "الساعة والتاريخ");
    panel.setAttribute("dir", "rtl");
    panel.innerHTML = '<div class="anrsh-clock-time" aria-live="off"><span class="anrsh-clock-hours">00</span><span class="anrsh-clock-colon">:</span><span class="anrsh-clock-minutes">00</span><span class="anrsh-clock-colon">:</span><span class="anrsh-clock-seconds">00</span></div><div class="anrsh-clock-date"></div>';
    topBar.insertAdjacentElement("afterend", panel);
    const time = panel.querySelector(".anrsh-clock-time");
    const date = panel.querySelector(".anrsh-clock-date");
    const update = () => {
      const now = new Date();
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Algiers", hour: "2-digit", minute: "2-digit",
        second: "2-digit", hourCycle: "h23"
      }).formatToParts(now);
      const get = type => parts.find(part => part.type === type)?.value || "00";
      panel.querySelector(".anrsh-clock-hours").textContent = get("hour");
      panel.querySelector(".anrsh-clock-minutes").textContent = get("minute");
      panel.querySelector(".anrsh-clock-seconds").textContent = get("second");
      date.textContent = new Intl.DateTimeFormat("ar-DZ", {
        timeZone: "Africa/Algiers", weekday: "long", year: "numeric",
        month: "long", day: "numeric"
      }).format(now);
    };
    update();
    window.setInterval(update, 1000);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})();
