/* =============================================================
   INNSTILLINGER – her endrer du nesten alt på nettsiden.
   Lagre filen, last opp til GitHub, så oppdaterer Vercel siden.
   ============================================================= */

window.SITE = {
  // ---- Navn og kontakt (bytt når du har bestemt deg) ----
  brand: "Ta båtlappen",         // Vises i meny, titler og bunntekst
  tagline: "båtførerkurs med prøve samme dag", // Vises i fanetittelen på forsiden
  company: "TaBåtlappen",
  owner: "Edvard Sukken Andersen",  // Selger og behandlingsansvarlig (privatperson til foretak er registrert)
  address: "",                   // Postadresse til selger, f.eks. "Gateveien 1, 0150 Oslo" – må fylles inn før salg       // Firmanavn slik det står i Brønnøysund (f.eks. "Ta båtlappen AS")
  orgnr: "",                     // Tomt = skjules. Fyll inn når firmaet er registrert
  email: "edvardsandersen@gmail.com",
  phone: "",                     // f.eks. "+47 400 00 000" (tomt = skjules)

  // Hvor "Meld interesse"-skjemaet sendes. Tomt = FormSubmit til e-posten over.
  interestFormUrl: "",

  // ---- Priser i kroner (null = vises som [PRIS]) ----
  prices: {
    course: 1999,        // Dagskurs med prøve
    student: 1799,       // Dagskurs for studenter
    examOnly: 699,       // Kun prøven
    feeInsurance: 499,  // Gebyrforsikring
    flexible: 499,       // Fri ombooking
    giftCard: 2939,      // Gavekort
    business: 1499       // Bedriftskurs per deltaker, "fra"
  },
  businessMinPeople: 10,
  giftCardYears: 3,
  guaranteeMonths: 12,

  // ---- Lenker til Checkin (lim inn når du har laget arrangementene) ----
  giftCardUrl: "",       // Lenke til gavekort i Checkin
  examOnlyUrl: "",       // Lenke til "kun prøven" i Checkin

  // ---- Kursdatoer ----
  // date: "ÅÅÅÅ-MM-DD". Passerte datoer skjules automatisk.
  // date: "" = byen vises med "Dato kommer snart" og en "Meld interesse"-knapp.
  // bookingUrl: lenken til akkurat dette kurset i Checkin.
  //             Tom = knappen viser "Meld interesse" og åpner e-post.
  // Legg inn ekte datoer når de er klare. Ikke publiser datoer som ikke er bekreftet.
  courses: [
    { city: "Oslo", region: "Østlandet", date: "", start: "10:00", end: "16:00", venue: "", bookingUrl: "" },
    { city: "Fredrikstad", region: "Østlandet", date: "", start: "10:00", end: "16:00", venue: "", bookingUrl: "" },
    { city: "Bergen", region: "Vestlandet", date: "", start: "10:00", end: "16:00", venue: "", bookingUrl: "" },
    { city: "Stavanger", region: "Vestlandet", date: "", start: "10:00", end: "16:00", venue: "", bookingUrl: "" },
    { city: "Kristiansand", region: "Sørlandet", date: "", start: "10:00", end: "16:00", venue: "", bookingUrl: "" },
    { city: "Trondheim", region: "Trøndelag", date: "", start: "10:00", end: "16:00", venue: "", bookingUrl: "" },
    { city: "Tromsø", region: "Nord-Norge", date: "", start: "10:00", end: "16:00", venue: "", bookingUrl: "" },
    { city: "Bodø", region: "Nord-Norge", date: "", start: "10:00", end: "16:00", venue: "", bookingUrl: "" }
  ],

  // ---- Omtale (la stå tom til du har ekte omtaler) ----
  review: { rating: "", count: "", quote: "", author: "" }
};
