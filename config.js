// Adresa nasazeného Google Apps Scriptu pro poznámky zastupitelů (apps-script/Poznamky.gs,
// Nasadit → Webová aplikace → URL končící /exec). Dokud je prázdná, appka funguje bez poznámek.
window.API_URL = '';

// Kontakt, kam mají občané hlásit poruchy veřejného osvětlení (ukazuje se v mapce hlaseni/).
window.OBEC_KONTAKT = {
  nazev: 'Obecní úřad Stanoviště',
  tel: '',     // např. '+420 123 456 789'
  email: ''    // např. 'obec@stanoviste.cz'
};
