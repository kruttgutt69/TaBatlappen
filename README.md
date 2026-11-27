# Ta båtlappen – nettside

En enkel nettside i ren HTML, CSS og JavaScript. Ingen installasjon eller byggesteg – Vercel publiserer filene slik de er.

## Filer

| Fil | Hva den er |
|---|---|
| `assets/config.js` | **Innstillingene.** Navn, kontakt, priser, kursdatoer og bestillingslenker. Det er stort sett bare denne du trenger å endre. |
| `index.html` | Forsiden |
| `kurs.html` | Alle kursdatoer med søk og filter på landsdel |
| `bedrift.html` | Bedriftskurs med tilbudsforespørsel på e-post |
| `kursgaranti.html`, `vilkar.html`, `personvern.html` | Utkast til juridiske sider – må gjennomgås før lansering |
| `assets/style.css` | Farger og utseende (fargene står øverst i filen) |
| `assets/app.js` | Skriptet som fyller inn navn, priser og datoer |

## Publisere med GitHub og Vercel

1. Lag et nytt repository på GitHub og last opp alle filene (dra og slipp i nettleseren holder).
2. Gå til vercel.com → **Add New → Project** → velg repositoriet → **Deploy**. Ingen innstillinger trengs.
3. Hver gang du endrer en fil på GitHub, oppdaterer Vercel siden automatisk etter noen sekunder.
4. Eget domene: Vercel → prosjektet → **Settings → Domains**.

## Bytte navn

Åpne `assets/config.js` og endre `brand` og `company`. Navnet oppdateres i meny, titler og bunntekst på alle sider.

## Legge til kursdatoer

I `assets/config.js`, under `courses`, legg til en linje per kurs:

```js
{ city: "Ålesund", region: "Vestlandet", date: "2027-05-08", start: "10:00", end: "16:00", venue: "Adresse", bookingUrl: "https://..." },
```

- `region` må være en av: Nord-Norge, Trøndelag, Vestlandet, Sørlandet, Østlandet.
- Datoer som har passert, skjules automatisk.
- Står `date` tom, vises byen med «Dato kommer snart» og en «Meld interesse»-knapp.

## Koble til Checkin (bestilling og betaling)

1. Lag konto på checkin.no og koble til firmaet.
2. Lag ett arrangement per kursdato (eller ett arrangement med flere datoer). Legg inn billettyper for ordinær og student, og tilleggene (øvingspakke, gebyrforsikring, fri ombooking).
3. Kopier påmeldingslenken og lim den inn som `bookingUrl` på riktig kurs i `config.js`.
4. Lag også et arrangement for gavekort og for «kun prøven», og lim lenkene inn i `giftCardUrl` og `examOnlyUrl`.

Så lenge `bookingUrl` er tom, viser knappen «Meld interesse» og åpner en e-post til deg.

## Før lansering

- [ ] Navn, org.nr. og e-post i `config.js`
- [ ] Priser i `config.js`
- [ ] Ekte kursdatoer med Checkin-lenker
- [ ] Avtale med godkjent testsenter (Norsk Test) for prøve samme dag
- [ ] Gå gjennom salgsvilkår, kursgaranti og personvern
- [ ] Ekte omtaler i `review` når du har dem (aldri oppdiktede)
