(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");

  /* ------------------------------------------------------------------
     Konfiguration – hier Preise (EUR) und Bestell-Links pflegen.
     ACHTUNG: Platzhalterwerte! Vor dem Livegang durch echte Preise ersetzen.
     ------------------------------------------------------------------ */
  var PLANS = [
    { id: "m1",  title: "1 Monat",   months: 1 },
    { id: "m3",  title: "3 Monate",  months: 3 },
    { id: "m6",  title: "6 Monate",  months: 6, featured: true, flag: "Beliebt" },
    { id: "m12", title: "12 Monate", months: 12, flag: "Bestpreis" }
  ];
  // PRICES[Geräte][Plan-ID] in Euro
  var PRICES = {
    1: { m1: 14.99, m3: 34.99, m6: 54.99, m12: 89.99 },
    2: { m1: 22.99, m3: 54.99, m6: 84.99, m12: 139.99 },
    3: { m1: 29.99, m3: 74.99, m6: 114.99, m12: 189.99 },
    4: { m1: 36.99, m3: 94.99, m6: 144.99, m12: 239.99 }
  };
  // Bestell-Links je Geräte/Plan. Leer = Weiterleitung zum Kontaktformular.
  var CHECKOUT = {
    // "1-m1": "https://shop.example.de/checkout?plan=1-m1"
  };
  var FALLBACK_CHECKOUT = "#kontakt";

  function fmt(n) {
    return n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /* Mobile Navigation */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");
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
    var html = PLANS.map(function (p) {
      var price = PRICES[devices][p.id];
      var perMonth = price / p.months;
      var key = devices + "-" + p.id;
      var href = CHECKOUT[key] || FALLBACK_CHECKOUT;
      return '<article class="plan' + (p.featured ? " plan--featured" : "") + '">' +
        (p.flag ? '<span class="plan__flag">' + p.flag + "</span>" : "") +
        "<h3>" + p.title + "</h3>" +
        '<div class="plan__price">' + fmt(price) + "<small> €</small></div>" +
        '<div class="plan__per">≈ ' + fmt(perMonth) + " € pro Monat</div>" +
        "<ul><li>" + devices + (devices === 1 ? " Gerät" : " Geräte") + " gleichzeitig</li>" +
        "<li>Alle Sender &amp; Video-on-Demand</li>" +
        "<li>HD / Full HD / 4K</li>" +
        "<li>Support per E-Mail &amp; Chat</li></ul>" +
        '<a class="btn btn--block" href="' + href + '" data-plan="' + key + '">Jetzt wählen</a>' +
        "</article>";
    }).join("");
    plansEl.innerHTML = html;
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

  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
})();
