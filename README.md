# Pozemky obce Stanoviště

Webová aplikace (PWA) s mapou pozemků ve vlastnictví obce Stanoviště (k.ú. Stanoviště na Moravě, LV 1).

- letecký snímek (ortofoto ČÚZK) a hranice všech parcel v katastrálním území
- obecní pozemky barevně podle druhu, podle inventurního soupisu k 30. 9. 2026
- **Moje poloha**: ukáže, kde stojíš a na čí parcele
- **Poznámky k parcelám**: sdílené mezi zastupiteli, ukládají se do Google tabulky
- **Veřejné osvětlení**: zaměřování sloupů v terénu a mapka pro občany na hlášení poruch
- jde přidat na plochu telefonu a otevře se i bez signálu (už prohlédnuté části mapy)

## Veřejné osvětlení a hlášení poruch

- V appce: menu ☰ → *Veřejné osvětlení* → **Zaměřovat sloupy v terénu**. U každého sloupu klepni na „+ Sloup tady“ (nebo klepni do mapy přesně na sloup). Čísla sloupů se přidělují postupně a dají se změnit.
- Mapka pro občany: **https://necastomas1.github.io/pozemky-stanoviste/hlaseni/**. Občan klepne na sloup, vybere druh poruchy a odešle. Obci přijde e-mail a hlášení se zapíše do listu „Poruchy“.
- Hlášení se v appce vyřizují v detailu sloupu (V řešení / Vyřízeno). Vyřízené sloupy přestanou svítit červeně i v mapce pro občany.

## Zapnutí backendu (poznámky, sloupy, hlášení) – jednou

1. Na Google Disku obce vytvoř novou tabulku, např. „Pozemky a VO – data“.
2. V tabulce: **Rozšíření → Apps Script**. Smaž ukázkový kód a vlož obsah souboru `apps-script/Kod.gs`. Ulož.
3. **Nastavení projektu** (ozubené kolo) → **Vlastnosti skriptu** → přidej:
   - `HESLO` – heslo pro zastupitele,
   - `EMAIL` – kam mají chodit hlášení poruch (víc adres odděl čárkou).
4. **Nasadit → Nové nasazení** → typ **Webová aplikace**, *Spustit jako: Já*, *Kdo má přístup: Kdokoli* → Nasadit a povol přístup (tabulka a odesílání e-mailů).
5. Adresu webové aplikace (končí `/exec`) vlož do `config.js` jako `window.API_URL`.
6. Každý zastupitel si v appce v menu ☰ vyplní své jméno a heslo.

Poznámky a hlášení bez hesla nikdo nepřečte. Občané vidí jen polohy a čísla sloupů a to, jestli je u sloupu porucha nahlášená.

## Zdroje dat

Hranice parcel a ortofoto © ČÚZK (stav k 9. 11. 2026), seznam obecních pozemků z inventurního soupisu k 30. 9. 2026.
Mapa má informativní charakter a nenahrazuje výpis z katastru nemovitostí.
