# Pozemky obce Stanoviště

Webová aplikace (PWA) s mapou pozemků ve vlastnictví obce Stanoviště (k.ú. Stanoviště na Moravě, LV 1).

- letecký snímek (ortofoto ČÚZK) a hranice všech parcel v katastrálním území
- obecní pozemky barevně podle druhu, podle inventurního soupisu k 30. 9. 2026
- **Moje poloha**: ukáže, kde stojíš a na čí parcele
- **Poznámky k parcelám**: sdílené mezi zastupiteli, ukládají se do Google tabulky
- **Veřejné osvětlení**: zaměřování sloupů v terénu a mapka očíslovaných sloupů pro občany
- jde přidat na plochu telefonu a otevře se i bez signálu (už prohlédnuté části mapy)

## Veřejné osvětlení

- **Zaměření sloupů:** v appce menu ☰ → *Veřejné osvětlení* → **Zaměřovat sloupy v terénu**. U každého sloupu klepni na „+ Sloup tady“, nebo klepni do mapy přesně na sloup. Čísla se přidělují postupně a dají se změnit. Zaměřené sloupy se ukládají v telefonu (modře orámované).
- **Zveřejnění:** menu → *Odeslat zaměřené sloupy* (nebo *Zkopírovat*) a pošli data Claudovi do chatu. Nahraje je do `data/sloupy.json` a pak je můžeš z telefonu smazat.
- **Mapka pro občany:** https://necastomas1.github.io/pozemky-stanoviste/hlaseni/ – očíslované sloupy, po klepnutí číslo sloupu a kontakt na úřad (telefon a e-mail z `config.js`, položka `OBEC_KONTAKT`).

## Poznámky zastupitelů (volitelné)

1. Na Google Disku obce vytvoř tabulku a otevři **Rozšíření → Apps Script**. Vlož obsah souboru `apps-script/Poznamky.gs` a ulož.
2. **Nastavení projektu** → **Vlastnosti skriptu** → přidej `HESLO` s heslem pro zastupitele.
3. **Nasadit → Nové nasazení → Webová aplikace**, *Spustit jako: Já*, *Přístup: Kdokoli*.
4. Adresu končící `/exec` vlož do `config.js` jako `window.API_URL`.

## Zdroje dat

Hranice parcel a ortofoto © ČÚZK (stav k 9. 11. 2026), seznam obecních pozemků z inventurního soupisu k 30. 9. 2026.
Mapa má informativní charakter a nenahrazuje výpis z katastru nemovitostí.
