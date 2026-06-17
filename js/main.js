/* =========================================================
   Citamática — interactions
   ========================================================= */

// ---- CONFIG: real business WhatsApp number (international, no +). TODO: replace ----
const WHATSAPP_NUMBER = "50661619848"; // Citamática Costa Rica WhatsApp

/* ---------------- Language (default: Spanish) ---------------- */
const LANG_KEY = "citamatica_lang";
const htmlEl = document.documentElement;

function applyLang(lang) {
  const isEs = lang === "es";
  htmlEl.lang = lang;
  htmlEl.dir = "ltr";

  document.querySelectorAll("[data-es],[data-en]").forEach((el) => {
    const val = el.getAttribute(isEs ? "data-es" : "data-en");
    if (val !== null) el.textContent = val;
  });
  document.querySelectorAll("[data-es-ph],[data-en-ph]").forEach((el) => {
    const ph = el.getAttribute(isEs ? "data-es-ph" : "data-en-ph");
    if (ph !== null) el.setAttribute("placeholder", ph);
  });

  // Toggle button shows the OTHER language
  const toggleLabel = document.querySelector("#langToggle span");
  if (toggleLabel) toggleLabel.textContent = isEs ? "EN" : "ES";

  try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
}

const savedLang = (() => { try { return localStorage.getItem(LANG_KEY); } catch (e) { return null; } })();
applyLang(savedLang || "es");

document.getElementById("langToggle")?.addEventListener("click", () => {
  applyLang(htmlEl.lang === "es" ? "en" : "es");
});

/* ---------------- Mobile menu ---------------- */
const burger = document.getElementById("burger");
const navLinks = document.getElementById("navLinks");
const navScrim = document.getElementById("navScrim");

function setMenu(open) {
  if (!navLinks) return;
  navLinks.classList.toggle("open", open);
  burger?.classList.toggle("open", open);
  navScrim?.classList.toggle("open", open);
  document.body.classList.toggle("menu-open", open);
  burger?.setAttribute("aria-expanded", open ? "true" : "false");
}
function toggleMenu() { setMenu(!navLinks?.classList.contains("open")); }
function closeMenu() { setMenu(false); }

burger?.addEventListener("click", toggleMenu);
navScrim?.addEventListener("click", closeMenu);
navLinks?.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
window.addEventListener("resize", () => { if (window.innerWidth > 900) closeMenu(); });

/* ---------------- Nav scroll state ---------------- */
const nav = document.getElementById("nav");
const onScroll = () => nav?.classList.toggle("scrolled", window.scrollY > 12);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* ---------------- Scroll reveal (fallback) ---------------- */
function initRevealFallback() {
  if (document.documentElement.classList.contains("has-motion")) return;
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll("[data-reveal]").forEach((el) => revealObserver.observe(el));
}
window.addEventListener("load", () => setTimeout(initRevealFallback, 400));

/* ---------------- Animated counters (fallback) ---------------- */
function animateCount(el) {
  const target = parseFloat(el.getAttribute("data-count"));
  const prefix = el.getAttribute("data-prefix") || "";
  const suffix = el.getAttribute("data-suffix") || "";
  const dur = 1400;
  const start = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = prefix + Math.round(target * eased) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { animateCount(entry.target); countObserver.unobserve(entry.target); }
    });
  },
  { threshold: 0.6 }
);
function initCountFallback() {
  if (document.documentElement.classList.contains("has-spring-count")) return;
  document.querySelectorAll("[data-count]").forEach((el) => countObserver.observe(el));
}
window.addEventListener("load", () => setTimeout(initCountFallback, 400));

/* ---------------- Hero WhatsApp chat animation ---------------- */
const waBody = document.getElementById("waBody");
const chatScript = {
  es: [
    { side: "in", text: "Hola, ¿cuánto cuesta el Botox? 💉", t: "9:14 p.m." },
    { side: "out", text: "¡Hola! 🌿 Con mucho gusto. El Botox arranca en ₡90.000. ¿Le agendo una cita?", t: "9:14 p.m." },
    { side: "in", text: "Sí, mañana por la tarde me sirve", t: "9:15 p.m." },
    { side: "out", text: "¡Listo! ✅ Le agendé mañana a las 5:30 p.m. Le recuerdo antes 🔔", t: "9:15 p.m." },
  ],
  en: [
    { side: "in", text: "Hi, how much is Botox? 💉", t: "9:14 PM" },
    { side: "out", text: "Hi there 🌿 With pleasure! Botox starts at ₡90,000. Shall I book you in?", t: "9:14 PM" },
    { side: "in", text: "Yes, tomorrow afternoon works", t: "9:15 PM" },
    { side: "out", text: "Done ✅ Booked tomorrow at 5:30 PM. We'll remind you before 🔔", t: "9:15 PM" },
  ],
};

function renderChat() {
  if (!waBody) return;
  const lang = htmlEl.lang === "en" ? "en" : "es";
  const msgs = chatScript[lang];
  waBody.innerHTML = "";
  let delay = 300;
  msgs.forEach((m) => {
    if (m.side === "out") {
      const typing = document.createElement("div");
      typing.className = "bubble bubble--typing";
      typing.innerHTML = "<i></i><i></i><i></i>";
      setTimeout(() => waBody.appendChild(typing), delay);
      delay += 700;
      setTimeout(() => typing.remove(), delay);
    }
    const b = document.createElement("div");
    b.className = "bubble bubble--" + m.side;
    b.innerHTML = m.text + "<small>" + m.t + "</small>";
    const showAt = delay;
    setTimeout(() => waBody.appendChild(b), showAt);
    delay += 650;
  });
}

let chatStarted = false;
const heroPhone = document.querySelector(".hero__phone");
if (heroPhone) {
  const heroObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting && !chatStarted) { chatStarted = true; renderChat(); } });
  }, { threshold: 0.3 });
  heroObs.observe(heroPhone);
}
document.getElementById("langToggle")?.addEventListener("click", () => { if (chatStarted) renderChat(); });

/* ---------------- WhatsApp links ---------------- */
function waLink(text) { return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`; }
const waGreeting = {
  es: "¡Hola! Tengo una clínica y me gustaría saber más sobre Citamática 👋",
  en: "Hi, I run a clinic and I'd like to know more about Citamática 👋",
};
function refreshWaLinks() {
  const lang = htmlEl.lang === "en" ? "en" : "es";
  const link = waLink(waGreeting[lang]);
  document.getElementById("waBtn")?.setAttribute("href", link);
  document.getElementById("fabWa")?.setAttribute("href", link);
}
refreshWaLinks();
document.getElementById("langToggle")?.addEventListener("click", refreshWaLinks);

/* ---------------- Lead form (emails submissions via FormSubmit) ---------------- */
const LEAD_EMAIL = "abdelmalek.benrais03@gmail.com";
const form = document.getElementById("leadForm");
const submitBtn = document.getElementById("formSubmit");

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const required = ["name", "clinic", "phone"];
  let ok = true;
  required.forEach((id) => {
    const el = document.getElementById(id);
    if (!el.value.trim()) { el.classList.add("invalid"); ok = false; }
    else el.classList.remove("invalid");
  });
  if (!ok) return;

  const isEs = htmlEl.lang !== "en";
  const data = {
    name: form.name.value.trim(),
    clinic: form.clinic.value.trim(),
    phone: form.phone.value.trim(),
    city: form.city.value.trim() || "-",
    message: form.message.value.trim() || "-",
    _subject: "🚀 Nuevo lead Citamática — " + form.clinic.value.trim(),
    _template: "table",
  };

  const original = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = isEs ? "Enviando…" : "Sending…";

  // Robust delivery: POST to FormSubmit via a hidden iframe (no CORS, always
  // reaches them, triggers the one-time activation email reliably, and keeps
  // the user on the page). We can't read the cross-origin response, so we treat
  // a completed POST as success and never hang.
  try {
    const iframeName = "fs_sink";
    let sink = document.getElementById(iframeName);
    if (!sink) {
      sink = document.createElement("iframe");
      sink.id = iframeName; sink.name = iframeName; sink.style.display = "none";
      document.body.appendChild(sink);
    }
    const hidden = document.createElement("form");
    hidden.action = "https://formsubmit.co/" + LEAD_EMAIL;
    hidden.method = "POST";
    hidden.target = iframeName;
    const fields = {
      ...data,
      _captcha: "false",
      _template: "table",
      _next: "https://citamatica.com/?enviado=1",
    };
    Object.entries(fields).forEach(([k, v]) => {
      const inp = document.createElement("input");
      inp.type = "hidden"; inp.name = k; inp.value = v;
      hidden.appendChild(inp);
    });
    document.body.appendChild(hidden);
    hidden.submit();

    // Show success shortly after the POST fires (we can't read cross-origin response)
    setTimeout(() => {
      const success = document.getElementById("formSuccess");
      if (success) success.hidden = false;
      form.querySelectorAll("input,textarea").forEach((el) => (el.disabled = true));
      submitBtn.textContent = isEs ? "✓ Enviado" : "✓ Sent";
      hidden.remove();
    }, 1200);
  } catch (err) {
    console.error("[Citamática] form error", err);
    submitBtn.disabled = false;
    submitBtn.textContent = original;
    alert(isEs
      ? "Hubo un problema al enviar. Probá de nuevo o escribinos por WhatsApp."
      : "Something went wrong. Please try again or reach us on WhatsApp.");
  }
});

/* ---------------- Interactive demo ---------------- */
const demoBody = document.getElementById("demoBody");
const demoChips = document.getElementById("demoChips");

const demoQA = {
  es: [
    { q: "¿Cuánto cuesta el Botox?", a: "¡Hola! 🌿 Con gusto. El Botox arranca en ₡90.000 según la zona. ¿Le agendo una valoración gratis?" },
    { q: "¿Abren los sábados?", a: "Sí ✅ Abrimos sábados de 9 a.m. a 2 p.m. ¿Qué hora le sirve?" },
    { q: "¿Dónde están ubicados?", a: "Estamos en Escazú, Centro Comercial, segundo piso. ¿Le mando la ubicación 📍?" },
    { q: "Quiero agendar una cita de láser", a: "¡Con mucho gusto! 💖 Tengo mañana 4:30 p.m. o el jueves 11 a.m. ¿Cuál le agendo?" },
  ],
  en: [
    { q: "How much is Botox?", a: "Hi there 🌿 With pleasure! Botox starts at ₡90,000 depending on the area. Want a free assessment?" },
    { q: "Are you open on Saturdays?", a: "Yes ✅ We're open Saturdays 9am to 2pm. What time works for you?" },
    { q: "Where are you located?", a: "We're in Escazú, the mall, 2nd floor. Want me to send the map pin 📍?" },
    { q: "I'd like to book laser", a: "With pleasure 💖 I have tomorrow 4:30pm or Thursday 11am. Which shall I book?" },
  ],
};

function pushBubble(side, text, withTyping, done) {
  if (side === "out" && withTyping) {
    const typing = document.createElement("div");
    typing.className = "bubble bubble--typing";
    typing.innerHTML = "<i></i><i></i><i></i>";
    demoBody.appendChild(typing);
    demoBody.scrollTop = demoBody.scrollHeight;
    setTimeout(() => {
      typing.remove();
      const b = document.createElement("div");
      b.className = "bubble bubble--out";
      b.textContent = text;
      demoBody.appendChild(b);
      demoBody.scrollTop = demoBody.scrollHeight;
      if (done) done();
    }, 850);
  } else {
    const b = document.createElement("div");
    b.className = "bubble bubble--" + side;
    b.textContent = text;
    demoBody.appendChild(b);
    demoBody.scrollTop = demoBody.scrollHeight;
    if (done) done();
  }
}

function buildDemoChips() {
  if (!demoChips) return;
  const lang = htmlEl.lang === "en" ? "en" : "es";
  demoChips.innerHTML = "";
  demoQA[lang].forEach((item) => {
    const chip = document.createElement("button");
    chip.className = "chip";
    chip.type = "button";
    chip.textContent = item.q;
    chip.addEventListener("click", () => {
      chip.disabled = true;
      pushBubble("in", item.q, false, () => {
        setTimeout(() => pushBubble("out", item.a, true), 350);
      });
    });
    demoChips.appendChild(chip);
  });
}

function resetDemo() {
  if (!demoBody) return;
  const lang = htmlEl.lang === "en" ? "en" : "es";
  demoBody.innerHTML = "";
  pushBubble("out", lang === "es"
    ? "¡Pura vida! 👋 Soy Citamática, la asistente de la clínica. Tocá una pregunta abajo 👇"
    : "Hi! 👋 I'm Citamática, the clinic's assistant. Tap any question below 👇", false);
  buildDemoChips();
}

if (demoBody) {
  let demoStarted = false;
  const demoObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting && !demoStarted) { demoStarted = true; resetDemo(); } });
  }, { threshold: 0.3 });
  demoObs.observe(demoBody);
  document.getElementById("langToggle")?.addEventListener("click", () => { if (demoStarted) resetDemo(); });
}
