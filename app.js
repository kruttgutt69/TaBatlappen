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
    return { interest: true, label: "Meld interesse" };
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
      (b.interest
        ? '<button type="button" class="btn btn-accent" data-interest="' + esc(c.city) + '" data-interest-date="' + esc(c.date || "") + '">' + b.label + "</button>"
        : '<a class="btn btn-accent" href="' + esc(b.href) + '" target="_blank" rel="noopener">' + b.label + "</a>") +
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
        '<p class="empty">Ingen kurs funnet her ennå. <button type="button" class="link-btn" data-interest="">Meld interesse</button>, så gir vi beskjed når vi kommer til din by.</p>';
    }
    render();
  }

  // ---- Meld interesse-skjema ----
  function interestForm() {
    var endpoint = S.interestFormUrl || (S.email ? "https://formsubmit.co/ajax/" + S.email : "");
    var dlg = document.createElement("dialog");
    dlg.className = "interest";
    dlg.setAttribute("aria-labelledby", "interesse-tittel");
    dlg.innerHTML =
      '<form method="dialog" class="interest-close"><button class="x" aria-label="Lukk">×</button></form>' +
      '<form class="interest-form" novalidate>' +
      '<h2 id="interesse-tittel">Meld interesse</h2>' +
      '<p class="muted" data-interest-lead>Legg igjen kontaktinfo, så sier vi fra når det er ledige plasser.</p>' +
      '<label>By<input name="by" autocomplete="address-level2" required></label>' +
      '<label>Navn<input name="navn" autocomplete="name" required></label>' +
      '<label>E-post<input name="epost" type="email" autocomplete="email" required></label>' +
      '<label><span>Mobil <span class="muted" style="font-weight:400">(valgfritt)</span></span><input name="mobil" type="tel" autocomplete="tel"></label>' +
      '<input type="text" name="_honey" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">' +
      '<p class="small muted">Vi bruker opplysningene bare til å gi deg beskjed om kurs. Se <a href="/personvern">personvern</a>.</p>' +
      '<button class="btn btn-accent" type="submit">Send</button>' +
      '<p class="status" role="status" aria-live="polite"></p>' +
      "</form>";
    document.body.appendChild(dlg);
    var form = dlg.querySelector(".interest-form");
    var status = dlg.querySelector(".status");
    var submit = form.querySelector('[type="submit"]');
    var dateVal = "";

    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-interest]");
      if (!btn) return;
      e.preventDefault();
      form.reset(); status.textContent = ""; status.className = "status";
      form.hidden = false; submit.disabled = false;
      var city = btn.getAttribute("data-interest") || "";
      dateVal = btn.getAttribute("data-interest-date") || "";
      form.by.value = city;
      dlg.querySelector("[data-interest-lead]").textContent = city
        ? "Legg igjen kontaktinfo, så sier vi fra når det er ledige plasser i " + city + "."
        : "Hvilken by vil du ta kurset i? Vi sier fra når vi kommer dit.";
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
      (city ? form.navn : form.by).focus();
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (form._honey.value) return;
      submit.disabled = true;
      status.className = "status"; status.textContent = "Sender …";
      var data = {
        _subject: "Interesse: kurs i " + form.by.value + (dateVal ? " " + dateVal : ""),
        _template: "table",
        _captcha: "false",
        by: form.by.value, navn: form.navn.value, epost: form.epost.value,
        mobil: form.mobil.value, dato: dateVal || "ikke valgt", side: location.pathname
      };
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (String(res.success) !== "true") throw new Error(res.message || "Feil");
        form.querySelectorAll("label, .small, [type=submit]").forEach(function (el) { el.hidden = true; });
        status.className = "status ok";
        status.textContent = "Takk! Vi gir deg beskjed på " + data.epost + ".";
      }).catch(function () {
        submit.disabled = false;
        status.className = "status err";
        status.innerHTML = 'Noe gikk galt. Prøv igjen, eller send en e-post til <a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a>.";
      });
    });
    dlg.addEventListener("close", function () {
      form.querySelectorAll("label, .small, [type=submit]").forEach(function (el) { el.hidden = false; });
    });
  }

  // ---- Bestill gavekort (manuell Vipps/faktura til Checkin er klar) ----
  function giftForm() {
    var endpoint = S.interestFormUrl || (S.email ? "https://formsubmit.co/ajax/" + S.email : "");
    var price = Number((S.prices || {}).giftCard) || 0;
    var dlg = document.createElement("dialog");
    dlg.className = "interest";
    dlg.setAttribute("aria-labelledby", "gave-tittel");
    dlg.innerHTML =
      '<form method="dialog" class="interest-close"><button class="x" aria-label="Lukk">×</button></form>' +
      '<form class="interest-form" novalidate>' +
      '<h2 id="gave-tittel">Bestill gavekort</h2>' +
      '<p class="muted">Dagskurs med prøve, prøvegebyret inkludert. Gyldig i ' + esc(S.giftCardYears || 3) + ' år.</p>' +
      '<label>Ditt navn<input name="navn" autocomplete="name" required></label>' +
      '<label>E-post<input name="epost" type="email" autocomplete="email" required></label>' +
      '<label>Mobil<input name="mobil" type="tel" autocomplete="tel" required></label>' +
      '<label><span>Navn på gavekortet <span class="muted" style="font-weight:400">(den som får det)</span></span><input name="mottaker" required></label>' +
      '<label>Antall<select name="antall">' + [1,2,3,4,5].map(function (n) { return "<option>" + n + "</option>"; }).join("") + "</select></label>" +
      '<fieldset><legend>Betaling</legend>' +
      '<label class="radio"><input type="radio" name="betaling" value="Vipps" checked> Vipps-forespørsel til mobilnummeret</label>' +
      '<label class="radio"><input type="radio" name="betaling" value="Faktura på e-post"> Faktura på e-post</label>' +
      "</fieldset>" +
      '<label><span>Hilsen på gavekortet <span class="muted" style="font-weight:400">(valgfritt)</span></span><textarea name="hilsen" rows="2" maxlength="200"></textarea></label>' +
      '<input type="text" name="_honey" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">' +
      '<p class="total">Totalt: <strong data-total></strong></p>' +
      '<p class="small muted">Du betaler først når du får Vipps-forespørselen eller fakturaen. Gavekortet sendes som PDF på e-post når betalingen er mottatt. Se <a href="/vilkar">salgsvilkår</a> og <a href="/personvern">personvern</a>.</p>' +
      '<button class="btn btn-accent" type="submit">Bestill gavekort</button>' +
      '<p class="status" role="status" aria-live="polite"></p>' +
      "</form>";
    document.body.appendChild(dlg);
    var form = dlg.querySelector(".interest-form");
    var status = dlg.querySelector(".status");
    var submit = form.querySelector('[type="submit"]');
    var totalEl = form.querySelector("[data-total]");
    var parts = "label, fieldset, .small, .total, [type=submit]";
    function total() { totalEl.textContent = kr(price * +form.antall.value); }
    form.antall.addEventListener("change", total);

    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-giftcard]");
      if (!btn || S.giftCardUrl) return;
      e.preventDefault();
      form.reset(); total(); status.textContent = ""; status.className = "status"; submit.disabled = false;
      form.querySelectorAll(parts).forEach(function (el) { el.hidden = false; });
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
      form.navn.focus();
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (form._honey.value) return;
      submit.disabled = true;
      status.className = "status"; status.textContent = "Sender …";
      var betaling = form.querySelector('input[name="betaling"]:checked').value;
      var data = {
        _subject: "GAVEKORT-BESTILLING: " + form.antall.value + " stk – " + form.navn.value,
        _template: "table",
        _captcha: "false",
        kjoper: form.navn.value, epost: form.epost.value, mobil: form.mobil.value,
        navn_paa_gavekort: form.mottaker.value, antall: form.antall.value,
        totalt: kr(price * +form.antall.value), betaling: betaling,
        hilsen: form.hilsen.value || "(ingen)"
      };
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (String(res.success) !== "true") throw new Error(res.message || "Feil");
        form.querySelectorAll(parts).forEach(function (el) { el.hidden = true; });
        status.className = "status ok";
        status.textContent = "Takk for bestillingen! Du får " +
          (betaling === "Vipps" ? "en Vipps-forespørsel på " + data.mobil : "faktura på " + data.epost) +
          " innen ett døgn. Gavekortet sendes på e-post når betalingen er mottatt.";
      }).catch(function () {
        submit.disabled = false;
        status.className = "status err";
        status.innerHTML = 'Noe gikk galt. Prøv igjen, eller send en e-post til <a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a>.";
      });
    });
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
    interestForm();
    giftForm();
  });
})();
