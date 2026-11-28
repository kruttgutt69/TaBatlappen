/* Felles skript for alle sider. Du trenger normalt ikke endre denne filen. */
(function () {
  var S = window.SITE || {};
  var REGIONS = ["Alle", "Nord-Norge", "Trøndelag", "Vestlandet", "Sørlandet", "Østlandet"];
  var MONTHS = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"];
  var DAYS = ["søndag", "mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag"];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function kr(v) {
    return v == null || v === "" ? "Pris kommer" : Number(v).toLocaleString("nb-NO") + " kr";
  }
  function parseDate(iso) {
    var p = iso.split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function fmtDate(iso) {
    var d = parseDate(iso);
    return DAYS[d.getDay()] + " " + d.getDate() + ". " + MONTHS[d.getMonth()] + " " + d.getFullYear();
  }
  function upcoming() {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    return (S.courses || [])
      .filter(function (c) { return !c.date || parseDate(c.date) >= today; })
      .sort(function (a, b) {
        if (!a.date !== !b.date) return a.date ? -1 : 1;
        return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
      });
  }
  function bookingLink(c) {
    if (c.bookingUrl && c.date) return { href: c.bookingUrl, label: "Book plass", ext: true };
    var subj = encodeURIComponent("Interesse: kurs i " + c.city + (c.date ? " " + c.date : ""));
    return { href: "mailto:" + (S.email || "") + "?subject=" + subj, label: "Meld interesse", ext: false };
  }

  // ---- Navn, kontakt og priser inn i sidene ----
  function fill() {
    document.querySelectorAll("[data-brand]").forEach(function (el) { el.textContent = S.brand || ""; });
    document.querySelectorAll("[data-company]").forEach(function (el) { el.textContent = S.company || ""; });
    document.querySelectorAll("[data-orgnr]").forEach(function (el) { el.textContent = S.orgnr || ""; });
    document.querySelectorAll("[data-orgnr-wrap]").forEach(function (el) { if (!S.orgnr) el.style.display = "none"; });
    document.querySelectorAll("[data-email]").forEach(function (el) {
      el.textContent = S.email || "";
      if (el.tagName === "A") el.href = "mailto:" + S.email;
    });
    document.querySelectorAll("[data-phone]").forEach(function (el) {
      if (!S.phone) { el.style.display = "none"; return; }
      el.textContent = S.phone;
      if (el.tagName === "A") el.href = "tel:" + S.phone.replace(/\s/g, "");
    });
    document.querySelectorAll("[data-price]").forEach(function (el) {
      el.textContent = kr((S.prices || {})[el.getAttribute("data-price")]);
    });
    document.querySelectorAll("[data-value]").forEach(function (el) {
      var v = S[el.getAttribute("data-value")];
      if (v != null) el.textContent = v;
    });
    document.querySelectorAll("[data-link]").forEach(function (el) {
      var url = S[el.getAttribute("data-link")];
      if (url) { el.href = url; el.target = "_blank"; el.rel = "noopener"; }
      else if (el.getAttribute("href") === "mailto:") el.href = "mailto:" + (S.email || "");
    });
    var t = document.body.getAttribute("data-title");
    document.title = (t ? t + " – " : "") + (S.brand || "") + (t ? "" : (S.tagline ? " – " + S.tagline : ""));
    var y = document.querySelector("[data-year]");
    if (y) y.textContent = new Date().getFullYear();
  }

  // ---- Kursliste ----
  function card(c) {
    var b = bookingLink(c);
    return '<article class="date-card">' +
      '<div class="date-region">' + esc(c.region) + "</div>" +
      '<h3 class="date-city">' + esc(c.city) + "</h3>" +
      '<div class="date-meta">' + (c.date ? esc(fmtDate(c.date)) + " · kl. " + esc(c.start) + "–" + esc(c.end) : "Dato kommer snart") + "</div>" +
      (c.venue ? '<div class="date-meta">' + esc(c.venue) + "</div>" : "") +
      '<a class="btn btn-accent" href="' + esc(b.href) + '"' + (b.ext ? ' target="_blank" rel="noopener"' : "") + ">" + b.label + "</a>" +
      "</article>";
  }

  function courseList(root) {
    var limit = +root.getAttribute("data-limit") || 0;
    var listEl = root.querySelector("[data-list]");
    var chips = root.querySelector("[data-regions]");
    var search = root.querySelector("[data-search]");
    var state = { region: "Alle", q: "" };

    if (chips) {
      chips.innerHTML = REGIONS.map(function (r) {
        return '<button type="button" class="chip" aria-pressed="' + (r === "Alle") + '" data-r="' + r + '">' + r + "</button>";
      }).join("");
      chips.addEventListener("click", function (e) {
        var btn = e.target.closest("button[data-r]");
        if (!btn) return;
        state.region = btn.getAttribute("data-r");
        chips.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b === btn); });
        render();
      });
    }
    if (search) search.addEventListener("input", function () { state.q = search.value.trim().toLowerCase(); render(); });

    function render() {
      var list = upcoming().filter(function (c) {
        return (state.region === "Alle" || c.region === state.region) &&
          (!state.q || c.city.toLowerCase().indexOf(state.q) !== -1 || c.region.toLowerCase().indexOf(state.q) !== -1);
      });
      if (limit) list = list.slice(0, limit);
      listEl.innerHTML = list.length ? list.map(card).join("") :
        '<p class="empty">Ingen kurs funnet her ennå. <a href="mailto:' + esc(S.email) + '">Send oss en e-post</a>, så gir vi beskjed når vi kommer til din by.</p>';
    }
    render();
  }

  // ---- Omtale ----
  function review() {
    var el = document.querySelector("[data-review]");
    if (!el) return;
    var r = S.review || {};
    if (!r.quote) { (el.closest("section") || el).style.display = "none"; return; }
    el.innerHTML = (r.rating ? '<div class="review-score">★ ' + esc(r.rating) + "</div>" : "") +
      (r.count ? '<p class="muted">' + esc(r.count) + " vurderinger på Google</p>" : "") +
      "<blockquote>«" + esc(r.quote) + "»</blockquote>" +
      (r.author ? '<p class="muted">– ' + esc(r.author) + "</p>" : "");
  }

  // ---- Mobilmeny ----
  function menu() {
    var btn = document.querySelector(".menu-toggle");
    var nav = document.querySelector(".site-nav");
    if (!btn || !nav) return;
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    fill();
    document.querySelectorAll("[data-courses]").forEach(courseList);
    review();
    menu();
  });
})();
