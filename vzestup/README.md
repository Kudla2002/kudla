# Vzestup

Osobní appka: trénink a osmitýdenní plán, strava, jídelníček a nákup v Lidlu, mobilita, deník.
Čisté HTML, CSS a JavaScript bez build kroku, funguje offline a jde přidat na plochu.

**Appka:** https://kudla2002.github.io/kudla/vzestup/

**V repu nejsou žádná osobní data.** Vše je v zařízení a po přihlášení v souboru „Vzestup – data.json“
na Google Disku přihlášeného uživatele (oprávnění `drive.file`).

| Soubor | Co dělá |
|---|---|
| `js/core.js` | data, slučování a synchronizace, výpočty, import z Apple Health |
| `js/food.js` | jídelníček, nákupní seznam, úlovky ze slevy |
| `js/rig.js` | animovaná postavička, cviky a rutiny |
| `js/ui.js` | posuvníky, pravítko, přepínače, grafy |
| `js/views.js`, `js/main.js` | obrazovky a řízení |
| `data/letak.json` | akce z letáku Lidlu, aktualizuje se týdně |

## `data/letak.json`

`aktualizovano` (datum), `zdroje` (adresy) a `polozky`: `n` název, `cena`, `puv` původní cena, `j` jednotka,
`g` gramy v balení (u masa a mléčných, kvůli ceně za kilo), `od`, `do` platnost,
`karta` cena platí s Lidl Plus, `pozn` poznámka, `k` klíč suroviny z `js/food.js` (např. `kure`, `mlete`, `ryba`, `tvaroh`, `eidam`),
podle kterého se akce ukáže v seznamu a promítne do jídelníčku.

Po změně kódu zvyš verzi `C` v `sw.js`.
