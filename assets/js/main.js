(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");

  /* ------------------------------------------------------------------
     Konfiguration – hier Preise (EUR) und Bestell-Links pflegen.
     Reihenfolge der Karten = Reihenfolge in PLANS.
     ------------------------------------------------------------------ */
  var PLANS = [
    { id: "m12", title: "1 Jahr",    sub: "12 Monate", months: 12, featured: true, flag: "★ Bester Preis" },
    { id: "m6",  title: "6 Monate",  sub: "",          months: 6 },
    { id: "m3",  title: "3 Monate",  sub: "",          months: 3 },
    { id: "m1",  title: "1 Monat",   sub: "",          months: 1 }
  ];
  // PRICES[Geräte][Plan-ID] in Euro (einmalige Zahlung)
  var PRICES = {
    1: { m12: 49,  m6: 39,  m3: 29, m1: 9 },
    2: { m12: 89,  m6: 69,  m3: 50, m1: 18 },
    3: { m12: 135, m6: 105, m3: 75, m1: 27 },
    4: { m12: 180, m6: 140, m3: 99, m1: 36 },
    5: { m12: 225, m6: 175, m3: 120, m1: 45 }
  };
  var FEATURES = [
    "Live-Kanäle",
    "Filme und Serien (VOD)",
    "HD- und 4K-Bildqualität",
    "Elektronischer Programmführer (EPG)",
    "Catch-up-TV, sofern verfügbar",
    "Unterstützte Streaming-Geräte",
    "Kundenservice"
  ];
  // Bestell-Links je Geräte/Plan, z. B. "1-m12". Leer = Weiterleitung zum Kontaktformular.
  var CHECKOUT = {
    // "1-m12": "https://shop.example.de/checkout?plan=1-m12"
  };
  var FALLBACK_CHECKOUT = "#kontakt";
  // WhatsApp-Nummer im internationalen Format ohne "+" (z. B. "491701234567").
  // Leer = Button führt zum Kontaktbereich.
  var WHATSAPP_NUMBER = "";

  function fmt(n) {
    return n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /* Mobile Navigation */
  var toggle = document.querySelector(".menu-btn");
  var nav = document.getElementById("primary-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* Preise: Geräte-Tabs */
  var plansEl = document.getElementById("plans");
  var tabs = document.querySelectorAll(".tab");
  function renderPlans(devices) {
    if (!plansEl) return;
    var devLabel = devices + (devices === 1 ? " Gerät" : " Geräte");
    var monthly = PRICES[devices].m1;
    plansEl.innerHTML = PLANS.map(function (p) {
      var price = PRICES[devices][p.id];
      var key = devices + "-" + p.id;
      var href = CHECKOUT[key] || FALLBACK_CHECKOUT;
      var save = Math.round((1 - price / (monthly * p.months)) * 100);
      var sub = (p.sub ? p.sub + " · " : "") + devLabel;
      return '<article class="plan' + (p.featured ? " plan--featured" : "") + '">' +
        (p.flag ? '<span class="plan__flag">' + p.flag + "</span>" : "") +
        '<h3>' + p.title + "</h3>" +
        '<div class="plan__sub">' + sub + "</div>" +
        '<div class="plan__price">' + price.toLocaleString("de-DE") + "<small>&nbsp;€</small></div>" +
        '<div class="plan__once">Einmalige Zahlung</div>' +
        '<div class="plan__per">' + (p.months > 1 ? "≈ " + fmt(price / p.months) + " € pro Monat" : "&nbsp;") + "</div>" +
        (save > 0 ? '<div class="plan__save">Spare ' + save + " %</div>" : '<div class="plan__save plan__save--none"></div>') +
        (p.featured ? '<div class="plan__bonus"><span aria-hidden="true">★</span><div><strong>IBO Player Pro Premium Abo</strong><small>kostenlos inklusive</small></div></div>' : "") +
        "<ul>" + FEATURES.map(function (f) { return "<li>" + f + "</li>"; }).join("") + "</ul>" +
        '<a class="btn btn--block' + (p.featured ? "" : " btn--outline-dark") + '" href="' + href + '" data-plan="' + key + '">Jetzt starten →</a>' +
        "</article>";
    }).join("");
  }
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { t.setAttribute("aria-selected", "false"); });
      tab.setAttribute("aria-selected", "true");
      renderPlans(Number(tab.dataset.devices));
    });
  });
  renderPlans(1);

  /* FAQ-Akkordeon */
  document.querySelectorAll(".faq__q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
    });
  });

  /* Geräte-Streifen: auf Mobilgeräten endlos scrollen (Duplikat nur visuell) */
  var track = document.querySelector(".devices__track");
  if (track && window.matchMedia("(max-width: 860px)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    Array.prototype.slice.call(track.children).forEach(function (el) {
      var c = el.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      track.appendChild(c);
    });
  }

  /* Zähler */
  function animateCount(el) {
    var target = Number(el.dataset.count);
    var suffix = el.dataset.suffix || "";
    var dur = 1400, start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var v = Math.round(target * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString("de-DE") + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* Einblend-Effekte */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        en.target.querySelectorAll("[data-count]").forEach(animateCount);
        io.unobserve(en.target);
      });
    }, { threshold: 0.15 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
    document.querySelectorAll(".stats").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  /* Kontaktformular: mailto-Fallback (kein Backend vorhanden) */
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var subject = encodeURIComponent("Anfrage über iptvkompass.de");
      var body = encodeURIComponent("Name: " + d.get("name") + "\nE-Mail: " + d.get("email") + "\n\n" + d.get("message"));
      window.location.href = "mailto:" + form.dataset.mailto + "?subject=" + subject + "&body=" + body;
    });
  }

  var wa = document.getElementById("wa-fab");
  if (wa && WHATSAPP_NUMBER) {
    wa.href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent("Hallo IPTV Kompass, ich habe eine Frage.");
  } else if (wa) {
    wa.removeAttribute("target");
  }

  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
})();
