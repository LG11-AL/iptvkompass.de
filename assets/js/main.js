(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");

  /* ── Config ── */
  var PLANS = [
    { id: "m12", title: "1 Jahr",   sub: "12 Monate", months: 12, featured: true, flag: "★ Bester Preis" },
    { id: "m6",  title: "6 Monate", sub: "",           months: 6 },
    { id: "m3",  title: "3 Monate", sub: "",           months: 3 },
    { id: "m1",  title: "1 Monat",  sub: "",           months: 1 }
  ];
  var PRICES = {
    1: { m12: 49,  m6: 39,  m3: 29, m1: 9  },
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
  var CHECKOUT = {};
  var FALLBACK_CHECKOUT = "#kontakt";
  var WHATSAPP_NUMBER = "";

  function fmt(n) {
    return n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /* ── Mobile Navigation ── */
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

  /* ── Pricing: Device Switch ── */
  var plansEl = document.getElementById("plans-panel");
  var deviceSwitchEl = document.querySelector(".device-switch");
  var swTabs = document.querySelectorAll(".sw-tab");
  var deviceLabel = document.getElementById("device-label");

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
        "<h3>" + p.title + "</h3>" +
        '<div class="plan__sub">' + sub + "</div>" +
        '<div class="plan__price">' + price.toLocaleString("de-DE") + "<small>&nbsp;€</small></div>" +
        '<div class="plan__once">Einmalige Zahlung</div>' +
        '<div class="plan__per">' + (p.months > 1 ? "≈ " + fmt(price / p.months) + " € pro Monat" : "&nbsp;") + "</div>" +
        (save > 0 ? '<div class="plan__save">Spare ' + save + " %</div>" : '<div class="plan__save plan__save--none"></div>') +
        (p.featured ? '<div class="plan__bonus"><span aria-hidden="true">★</span><div><strong>IBO Player Pro Premium Abo</strong><small>kostenlos inklusive</small></div></div>' : "") +
        "<ul>" + FEATURES.map(function (f) { return "<li>" + f + "</li>"; }).join("") + "</ul>" +
        '<a class="hbtn hbtn--block' + (p.featured ? " hbtn--primary" : " hbtn--outline-dark") + '" href="' + href + '" data-plan="' + key + '">Jetzt starten</a>' +
        "</article>";
    }).join("");
  }

  swTabs.forEach(function (tab, idx) {
    tab.addEventListener("click", function () {
      swTabs.forEach(function (t) { t.setAttribute("aria-selected", "false"); });
      tab.setAttribute("aria-selected", "true");
      if (deviceSwitchEl) deviceSwitchEl.style.setProperty("--i", String(idx));
      var d = Number(tab.dataset.devices);
      if (deviceLabel) deviceLabel.textContent = d + (d === 1 ? " Gerät" : " Geräte");
      renderPlans(d);
    });
  });
  renderPlans(1);

  /* Plans dots */
  (function () {
    var dotsEl = document.getElementById("plans-dots");
    if (!dotsEl) return;
    dotsEl.innerHTML = PLANS.map(function (p, i) {
      return "<li" + (i === 0 ? ' class="is-active"' : "") + "></li>";
    }).join("");
  }());

  /* ── FAQ Accordion (nova style) ── */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var btn = item.querySelector("button");
    var panel = item.querySelector(".faq-panel");
    if (!btn || !panel) return;
    panel.style.height = "0";

    btn.addEventListener("click", function () {
      var isOpen = item.classList.contains("is-open");

      /* Close all open items */
      document.querySelectorAll(".faq-item.is-open").forEach(function (oi) {
        if (oi === item) return;
        oi.classList.remove("is-open");
        var ob = oi.querySelector("button");
        var op = oi.querySelector(".faq-panel");
        if (ob) ob.setAttribute("aria-expanded", "false");
        if (op) op.style.height = "0";
      });

      if (isOpen) {
        item.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
        panel.style.height = "0";
      } else {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        panel.style.height = panel.scrollHeight + "px";
      }
    });
  });

  /* ── Reveal on scroll ── */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        io.unobserve(en.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ── Contact form mailto fallback ── */
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var subject = encodeURIComponent("Anfrage über iptvkompass.de" + (d.get("subject") ? " – " + d.get("subject") : ""));
      var body = encodeURIComponent(
        "Name: " + d.get("name") +
        "\nE-Mail: " + d.get("email") +
        (d.get("subject") ? "\nBetreff: " + d.get("subject") : "") +
        "\n\n" + d.get("message")
      );
      window.location.href = "mailto:" + form.dataset.mailto + "?subject=" + subject + "&body=" + body;
    });
  }

  /* ── WhatsApp FAB ── */
  var wa = document.getElementById("wa-fab");
  if (wa && WHATSAPP_NUMBER) {
    wa.href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent("Hallo IPTV Kompass, ich habe eine Frage.");
    wa.setAttribute("target", "_blank");
  } else if (wa) {
    wa.removeAttribute("target");
  }

  /* ── Year ── */
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());

}());
