/**
 * Backend pro appku „Pozemky obce Stanoviště“ a mapku hlášení poruch VO.
 * Data jsou v listech této Google tabulky:
 *   Poznamky – poznámky zastupitelů k parcelám (jen s heslem)
 *   SloupyVO – sloupy veřejného osvětlení (zapisuje se jen s heslem, číst může kdokoli)
 *   Poruchy  – hlášení poruch od občanů (odeslat může kdokoli, číst jen s heslem)
 *
 * Nastavení (jednou):
 *  1. V Google tabulce: Rozšíření → Apps Script, vložit tento kód, uložit.
 *  2. Nastavení projektu (ozubené kolo) → Vlastnosti skriptu → přidat:
 *       HESLO = heslo pro zastupitele
 *       EMAIL = adresa, kam chodí hlášení poruch (víc adres oddělte čárkou)
 *  3. Nasadit → Nové nasazení → „Webová aplikace“, Spustit jako: Já, Přístup: Kdokoli → Nasadit.
 *     Při prvním nasazení Google požádá o povolení (tabulka + odesílání e-mailů).
 *  4. URL webové aplikace (končí /exec) vložit do config.js.
 *  Po každé změně kódu: Nasadit → Spravovat nasazení → upravit → Nová verze.
 */
const SHEETS = {
  Poznamky: ['id', 'parcela', 'text', 'autor', 'datum'],
  SloupyVO: ['id', 'cislo', 'lat', 'lng', 'pozn', 'autor', 'datum'],
  Poruchy: ['id', 'datum', 'sloup', 'lat', 'lng', 'druh', 'popis', 'jmeno', 'kontakt', 'stav', 'vyrizeno']
};
const PUBLIC = ['vo_list', 'report'];

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return out({ok: false, error: 'pozadavek'}); }
  const a = req.action;
  if (PUBLIC.indexOf(a) < 0) {
    const heslo = prop('HESLO');
    if (!heslo || req.key !== heslo) return out({ok: false, error: 'heslo'});
  }
  try {
    switch (a) {
      // ---------- veřejné ----------
      case 'vo_list': return out({ok: true, sloupy: voList()});
      case 'report': return out(report(req));
      // ---------- poznámky ----------
      case 'list': return out({ok: true, notes: rows('Poznamky').map(r => ({...r, parcela: String(r.parcela)}))});
      case 'add': {
        const text = str(req.text, 5000), parcela = str(req.parcela, 30);
        if (!text || !parcela) return out({ok: false, error: 'prazdne'});
        const n = {id: Utilities.getUuid(), parcela, text, autor: str(req.autor, 80), datum: new Date().toISOString()};
        append('Poznamky', n);
        return out({ok: true, note: n});
      }
      case 'delete': del('Poznamky', req.id); return out({ok: true});
      // ---------- sloupy VO ----------
      case 'vo_add': {
        const lat = Number(req.lat), lng = Number(req.lng);
        if (!isFinite(lat) || !isFinite(lng)) return out({ok: false, error: 'poloha'});
        return withLock(() => {
          const all = rows('SloupyVO');
          const cislo = req.cislo ? str(req.cislo, 20) : String(all.reduce((m, r) => Math.max(m, parseInt(r.cislo, 10) || 0), 0) + 1);
          const s = {id: Utilities.getUuid(), cislo, lat: round(lat), lng: round(lng), pozn: str(req.pozn, 300), autor: str(req.autor, 80), datum: new Date().toISOString()};
          append('SloupyVO', s, true);
          return out({ok: true, sloup: s});
        });
      }
      case 'vo_update': return withLock(() => {
        const ch = {};
        if (req.lat != null && req.lng != null) { ch.lat = round(Number(req.lat)); ch.lng = round(Number(req.lng)); }
        if (req.pozn != null) ch.pozn = str(req.pozn, 300);
        if (req.cislo != null) ch.cislo = str(req.cislo, 20);
        return out({ok: update('SloupyVO', req.id, ch)});
      });
      case 'vo_delete': del('SloupyVO', req.id); return out({ok: true});
      // ---------- poruchy ----------
      case 'report_list': return out({ok: true, poruchy: rows('Poruchy')});
      case 'report_set': return withLock(() => out({ok: update('Poruchy', req.id, {stav: str(req.stav, 20),
        vyrizeno: req.stav === 'vyřízeno' ? new Date() : ''})}));
    }
  } catch (err) { return out({ok: false, error: String(err)}); }
  return out({ok: false, error: 'akce'});
}

function doGet() { return out({ok: true, info: 'Backend Pozemky obce Stanoviště – běží.'}); }

/* ---------- veřejné funkce ---------- */
function voList() {
  const open = {};
  rows('Poruchy').forEach(r => { if (r.stav !== 'vyřízeno' && r.sloup) open[String(r.sloup)] = true; });
  return rows('SloupyVO').map(r => ({id: r.id, cislo: String(r.cislo), lat: Number(r.lat), lng: Number(r.lng), porucha: !!open[String(r.cislo)]}));
}

function report(req) {
  if (req.web) return {ok: true};                       // past na roboty (skryté pole)
  const druh = str(req.druh, 60), popis = str(req.popis, 2000);
  if (!druh && !popis) return {ok: false, error: 'prazdne'};
  // ochrana proti zahlcení: max. 40 hlášení za hodinu
  const c = CacheService.getScriptCache(), n = Number(c.get('rep') || 0);
  if (n > 40) return {ok: false, error: 'limit'};
  c.put('rep', String(n + 1), 3600);
  const r = {id: Utilities.getUuid(), datum: new Date(), sloup: str(req.sloup, 20), lat: req.lat ? round(Number(req.lat)) : '',
    lng: req.lng ? round(Number(req.lng)) : '', druh, popis, jmeno: str(req.jmeno, 100), kontakt: str(req.kontakt, 120), stav: 'nové', vyrizeno: ''};
  withLock(() => append('Poruchy', r, true));
  const to = prop('EMAIL');
  if (to) {
    const kde = r.sloup ? 'sloup č. ' + r.sloup : 'bez čísla sloupu';
    const mapa = r.lat ? '\nMísto na mapě: https://mapy.com/cs/zakladni?x=' + r.lng + '&y=' + r.lat + '&z=19' : '';
    MailApp.sendEmail({to: to, subject: 'Porucha VO – ' + kde + (druh ? ' – ' + druh : ''),
      body: 'Nové hlášení poruchy veřejného osvětlení\n\nKde: ' + kde + mapa + '\nDruh: ' + druh + '\nPopis: ' + (popis || '-') +
        '\nNahlásil(a): ' + (r.jmeno || '-') + '\nKontakt: ' + (r.kontakt || '-') + '\nČas: ' + r.datum.toLocaleString('cs-CZ') +
        '\n\nHlášení je v tabulce, list „Poruchy“: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()});
  }
  return {ok: true};
}

/* ---------- pomocné ---------- */
function prop(k) { return PropertiesService.getScriptProperties().getProperty(k); }
function str(v, n) { return String(v == null ? '' : v).slice(0, n).trim(); }
function round(x) { return Math.round(x * 1e7) / 1e7; }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function withLock(fn) { const l = LockService.getScriptLock(); l.waitLock(10000); try { return fn(); } finally { l.releaseLock(); } }

function sheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(SHEETS[name]); sh.setFrozenRows(1); }
  return sh;
}
function rows(name) {
  const v = sheet(name).getDataRange().getValues(), h = v[0];
  return v.slice(1).filter(r => r[0]).map(r => {
    const o = {}; h.forEach((k, i) => o[k] = r[i] instanceof Date ? r[i].toISOString() : r[i]); return o;
  });
}
function append(name, obj, locked) {
  const row = SHEETS[name].map(k => (k === 'parcela' || k === 'cislo' || k === 'sloup') && obj[k] !== '' ? "'" + obj[k] : (k === 'datum' && typeof obj[k] === 'string' ? new Date(obj[k]) : obj[k]));
  if (locked) sheet(name).appendRow(row); else withLock(() => sheet(name).appendRow(row));
}
function update(name, id, ch) {
  const sh = sheet(name), v = sh.getDataRange().getValues(), h = v[0];
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === String(id)) {
    Object.keys(ch).forEach(k => { const c = h.indexOf(k); if (c >= 0) sh.getRange(i + 1, c + 1).setValue(k === 'cislo' ? "'" + ch[k] : ch[k]); });
    return true;
  }
  return false;
}
function del(name, id) {
  withLock(() => {
    const sh = sheet(name), v = sh.getDataRange().getValues();
    for (let i = v.length - 1; i >= 1; i--) if (String(v[i][0]) === String(id)) { sh.deleteRow(i + 1); break; }
  });
}
