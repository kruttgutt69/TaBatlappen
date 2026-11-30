#!/usr/bin/env python3
"""Lager én side per by (batforerkurs-<by>.html) pluss sitemap.xml og robots.txt.

Kjør fra rotmappen:  python3 tools/byer.py
Legg til eller endre byer i BYER under, og kjør skriptet på nytt.
Kursdatoer legges fortsatt inn i config.js – sidene henter dem derfra.
"""
import html
import json
import os
from datetime import date

SITE = "https://www.xn--tabtlappen-35a.no"
BRAND = "TaBåtlappen"
PRICE = {"course": 1999, "student": 1799, "examOnly": 699}

# by, slug, landsdel, farvann/område (brukes i teksten), nabobyer/områder kunder kommer fra
BYER = [
    ("Oslo", "oslo", "Østlandet", "Oslofjorden", "Bærum, Asker, Lillestrøm og resten av Oslo-området"),
    ("Fredrikstad", "fredrikstad", "Østlandet", "Hvaler og ytre Oslofjord", "Sarpsborg, Hvaler, Halden og Moss"),
    ("Bergen", "bergen", "Vestlandet", "skjærgården rundt Bergen", "Askøy, Sotra, Os og Nordhordland"),
    ("Stavanger", "stavanger", "Vestlandet", "Boknafjorden og Ryfylke", "Sandnes, Sola, Randaberg og Jæren"),
    ("Kristiansand", "kristiansand", "Sørlandet", "Sørlandsskjærgården", "Vennesla, Lillesand, Søgne og Mandal"),
    ("Trondheim", "trondheim", "Trøndelag", "Trondheimsfjorden", "Malvik, Stjørdal, Melhus og Orkland"),
    ("Tromsø", "tromso", "Nord-Norge", "fjordene og sundene rundt Tromsø", "Balsfjord, Karlsøy og Senja"),
    ("Bodø", "bodo", "Nord-Norge", "Saltenfjorden og skjærgården i Salten", "Fauske, Saltdal og Steigen"),
]

LOGO = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FF8A3D" stroke-width="2" aria-hidden="true"><path d="M2 16c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2"/><path d="M2 20c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2"/><path d="M12 3v9M8 8l4-5 4 5"/></svg>'


def e(t):
    return html.escape(t, quote=True)


def faq(city, area):
    return [
        (f"Hvor holdes båtførerkurset i {city}?",
         f"Adressen står ved hver kursdato i {city} og i bekreftelsen du får når plassen er klar."),
        ("Hvor lang tid tar kurset?",
         "Kurset varer i omtrent seks timer inkludert pauser, og avsluttes med båtførerprøven samme dag. Prøven tar inntil én time, og du får resultatet med en gang."),
        ("Hva må jeg ta med?",
         "Gyldig legitimasjon med bilde. Før prøven oppretter du en profil på båtførerregisteret.no og betaler prøvegebyret der. Sjøkart, passer og linjal låner du av oss."),
        (f"Kan jeg bare ta prøven i {city}?",
         f"Ja. Har du lest pensum selv, kan du bestille «Kun prøven» og avlegge prøven på slutten av en kursdag i {city}."),
        ("Hvor gammel må jeg være?",
         "Du kan ta båtførerprøven fra du har fylt 14 år, men beviset utstedes først når du fyller 16. Foreldre kan bestille på vegne av barna sine."),
        ("Trenger jeg båtførerbevis?",
         f"Alle som er født i 1980 eller senere, må ha båtførerbevis for å føre båt som er lengre enn 8 meter eller har motor på 25 hk eller mer – også i {area}."),
    ]


def page(city, slug, region, area, around):
    url = f"{SITE}/batforerkurs-{slug}"
    title = f"Båtførerkurs i {city} – kurs og prøve samme dag"
    desc = (f"Båtførerkurs i {city} med båtførerprøven samme dag. Dagskurs med instruktør, "
            f"kartøving og prøve – {PRICE['course']:,} kr. Kursgaranti hvis du ikke består.").replace(",", " ")
    faqs = faq(city, area)
    others = [b for b in BYER if b[0] != city]

    ld = [
        {
            "@context": "https://schema.org",
            "@type": "Course",
            "name": f"Båtførerkurs i {city}",
            "description": f"Dagskurs i pensum til båtførerprøven i {city}, med prøven samme dag.",
            "inLanguage": "nb",
            "provider": {"@type": "Organization", "name": BRAND, "url": SITE},
            "offers": {"@type": "Offer", "category": "Paid", "price": PRICE["course"], "priceCurrency": "NOK", "url": url},
            "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "Onsite",
                                   "location": {"@type": "Place", "name": city,
                                                "address": {"@type": "PostalAddress", "addressLocality": city, "addressCountry": "NO"}}},
        },
        {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs],
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Forside", "item": SITE + "/"},
                {"@type": "ListItem", "position": 2, "name": "Kursdatoer", "item": SITE + "/kurs"},
                {"@type": "ListItem", "position": 3, "name": f"Båtførerkurs i {city}", "item": url},
            ],
        },
    ]

    faq_html = "\n".join(f"<details><summary>{e(q)}</summary><p>{e(a)}</p></details>" for q, a in faqs)
    other_html = " ".join(f'<a class="chip" href="/batforerkurs-{s}">{e(c)}</a>' for c, s, *_ in others)

    return f"""<!doctype html>
<html lang="no">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} | {BRAND}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="https://images.unsplash.com/photo-1777880652014-feee433c6be0?auto=format&amp;fit=crop&amp;q=75&amp;w=1200&amp;h=630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<script src="/config.js" defer></script>
<script src="/app.js" defer></script>
</head>
<body data-title="{e(title)}">
<a class="skip" href="#innhold">Hopp til innhold</a>
<header class="site-header">
<div class="wrap">
<a class="logo" href="/">{LOGO}<span data-brand></span></a>
<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="meny" aria-label="Meny">
<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
</button>
<nav class="site-nav" id="meny" aria-label="Hovedmeny">
<a href="/kurs">Kursdatoer</a>
<a href="/#priser">Priser</a>
<a href="/#hvem">Trenger jeg bevis?</a>
<a href="/#gavekort">Gavekort</a>
<a href="/bedrift">Bedrift</a>
<a href="/#faq">Spørsmål</a>
<a class="btn btn-accent" href="/kurs">Meld deg på</a>
</nav>
</div>
</header>
<main id="innhold">

<section class="page-hero"><div class="wrap">
<nav class="crumbs" aria-label="Brødsmuler"><a href="/">Forside</a> › <a href="/kurs">Kursdatoer</a> › {e(city)}</nav>
<h1>Båtførerkurs i {e(city)}</h1>
<p>Ta kurset og båtførerprøven samme dag i {e(city)}. Én dag med instruktør, kartøving og prøven til slutt – så er båtlappen i boks før sesongen.</p>
</div></section>

<section class="section"><div class="wrap">
<h2>Kursdatoer i {e(city)}</h2>
<div data-courses data-city="{e(city)}">
<div class="dates" data-list></div>
</div>
<p class="note">Kommer du fra {e(around)}? Kurset i {e(city)} er nærmest for deg.</p>
</div></section>

<section class="section white"><div class="wrap">
<h2>Slik foregår kursdagen</h2>
<div class="grid-3">
<div class="box"><strong>1. Gjennomgang av pensum</strong><p>Sjøveisregler, vikeplikt, sjømerker, lanterner, sikkerhet om bord og hva du gjør i en nødsituasjon.</p></div>
<div class="box"><strong>2. Kartøvelser</strong><p>Du øver på sjøkart med passer og linjal, slik du skal gjøre på prøven. Utstyret låner du av oss.</p></div>
<div class="box"><strong>3. Prøven samme dag</strong><p>Du avlegger båtførerprøven på slutten av dagen og får vite resultatet med en gang. Beviset kommer i posten.</p></div>
</div>
</div></section>

<section class="section" id="priser"><div class="wrap">
<h2>Pris for båtførerkurs i {e(city)}</h2>
<div class="grid-3">
<div class="box"><strong>Kun prøven</strong><p class="price-small"><span data-price="examOnly">{PRICE['examOnly']} kr</span></p><p>For deg som har lest pensum selv.</p><button type="button" class="btn btn-outline" data-book data-ticket="examOnly" data-city="{e(city)}">Bestill prøven</button></div>
<div class="box"><strong>Dagskurs med prøve</strong><p class="price-small"><span data-price="course">1 999 kr</span></p><p>Instruktør, kartøving og prøve samme dag. Stryker du, får du nytt kurs uten kostnad.</p><button type="button" class="btn btn-accent" data-book data-ticket="course" data-city="{e(city)}">Bestill kurs</button></div>
<div class="box"><strong>Student</strong><p class="price-small"><span data-price="student">1 799 kr</span></p><p>Samme dagskurs mot gyldig studentbevis.</p><button type="button" class="btn btn-outline" data-book data-ticket="student" data-city="{e(city)}">Bestill studentpris</button></div>
</div>
<p class="note">Prøvegebyret på 940 kr betales til Båtførerregisteret og kommer i tillegg. Se også <a href="/kursgaranti">kursgarantien</a> og <a href="/#gavekort">gavekort</a>.</p>
</div></section>

<section class="section white"><div class="wrap narrow prose">
<h2>Båtførerbevis i {e(city)}</h2>
<p>Skal du ut i {e(area)} med en båt over 8 meter eller med motor på 25 hk eller mer, må du ha båtførerbevis hvis du er født i 1980 eller senere. Beviset gir deg rett til å føre fritidsbåt inntil 15 meter. Mange forsikringsselskaper gir også lavere pris på båtforsikringen når du har beviset.</p>
<p>På kurset i {e(city)} går vi gjennom alt du trenger til prøven, og du øver på de samme typene kartoppgaver som du får på prøven. Du trenger ingen forkunnskaper.</p>
<p class="muted small">Kilde: <a href="https://www.sdir.no/fritidsbat/sertifikater/batforerbevis/" target="_blank" rel="noopener">Sjøfartsdirektoratet</a></p>
</div></section>

<section class="section" id="faq"><div class="wrap narrow faq">
<h2>Spørsmål om båtførerkurs i {e(city)}</h2>
{faq_html}
</div></section>

<section class="section white"><div class="wrap">
<h2>Båtførerkurs i andre byer</h2>
<div class="chips city-links">{other_html}</div>
</div></section>

<section class="section dark cta">
<div class="wrap">
<h2>Klar for sesongen i {e(city)}?</h2>
<p class="muted">Én dag, så er beviset i boks.</p>
<button type="button" class="btn btn-accent" data-book data-ticket="course" data-city="{e(city)}">Bestill plass</button>
</div>
</section>

</main>
<footer class="site-footer">
<div class="wrap">
<div>© <span data-year></span> <span data-company></span><span data-orgnr-wrap> · Org.nr. <span data-orgnr></span></span> · <a data-email href="#"></a> <a data-phone href="#"></a></div>
<div class="footer-links"><a href="/kursgaranti">Kursgaranti</a><a href="/vilkar">Salgsvilkår</a><a href="/personvern">Personvern og informasjonskapsler</a></div>
</div>
</footer>
</body>
</html>
"""


def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    for city, slug, region, area, around in BYER:
        with open(os.path.join(root, f"batforerkurs-{slug}.html"), "w", encoding="utf-8") as f:
            f.write(page(city, slug, region, area, around))

    today = date.today().isoformat()
    pages = ["/", "/kurs", "/bedrift", "/kursgaranti", "/vilkar", "/personvern"] + [f"/batforerkurs-{b[1]}" for b in BYER]
    urls = "\n".join(f"  <url><loc>{SITE}{p}</loc><lastmod>{today}</lastmod></url>" for p in pages)
    with open(os.path.join(root, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}\n</urlset>\n')
    with open(os.path.join(root, "robots.txt"), "w", encoding="utf-8") as f:
        f.write(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n")

    # Lenkeliste til byene (limes inn på kurs- og forsiden mellom markørene)
    links = " ".join(f'<a class="chip" href="/batforerkurs-{s}">{e(c)}</a>' for c, s, *_ in BYER)
    for name in ("kurs.html", "index.html"):
        p = os.path.join(root, name)
        s = open(p, encoding="utf-8").read()
        a, b = "<!-- byer:start -->", "<!-- byer:slutt -->"
        if a in s and b in s:
            s = s[:s.index(a) + len(a)] + f'\n<p class="muted small">Båtførerkurs i:</p>\n<div class="chips city-links">{links}</div>\n' + s[s.index(b):]
            open(p, "w", encoding="utf-8").write(s)
    print(f"Laget {len(BYER)} bysider, sitemap.xml og robots.txt")


if __name__ == "__main__":
    main()
