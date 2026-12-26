# Rise-of-the-Empire

[Výběr kampaní](https://leafaandromeda.github.io/Rise-of-the-Empire/) · [Under the Red Glass](https://leafaandromeda.github.io/Rise-of-the-Empire/role_select.html?campaign=REDGLASS) · [The Hut](https://leafaandromeda.github.io/Rise-of-the-Empire/role_select.html?campaign=HUT)

## GitHub Pages

V nastavení [Settings → Pages](https://github.com/leafaANDROMEDA/Rise-of-the-Empire/settings/pages) vyber při první aktivaci `Deploy from a branch`, větev `main` a složku `/ (root)`. Po aktivaci se web aktualizuje s každou změnou v `main`.

Soubor `.nojekyll` ponech v kořeni repozitáře. Prohlížeč načítá původní poznámky `.md` a sám zpracovává jejich tagy.

Původní web projektu je na [JakPik](https://jakpik.github.io/Rise-of-the-Empire/).

## Použití
Pro vytvoření poznámky, záznamu z kampaně, či NPC a dalších... Stačí vytvořit soubor s koncovkou .md v příslušné složce.
Všechny poznámky lze najít ve složce notes.
### Navigace kampaní

- **Under the Red Glass** má vlastní složku [notes/Under the Red Glass](<notes/Under the Red Glass>) a vlastní [NavBarRedGlass.json](source/json/NavBarRedGlass.json). Po přidání, přejmenování nebo změně tagů spusť v kořeni repozitáře `python source/json/generate_json.py REDGLASS`. Do stejného commitu přidej i přegenerovaný soubor. Úvodní stránka se jmenuje `Úvod.md`.
- **The Hut** má vlastní složku [notes/The Hut](<notes/The Hut>) a [NavBarHut.json](source/json/NavBarHut.json). Navigaci aktualizuj příkazem `python source/json/generate_json.py HUT`. Poznámky jsou rozdělené do složek `Postavy`, `Quests`, `Locations` a `NPCs`. Rozcestníky se automaticky řídí viditelností souborů.
- **Rise of the Empire** používá `python source/json/generate_json.py RISE` (také výchozí volba bez argumentu). Generátor vynechá celé složky Under the Red Glass a The Hut a soubory vedené výhradně v dalších dvou navigacích.
- **Neverwitch all along** a **Red City of Faith** používají ručně spravované `NavBarNever.json` a `NavBarRedCity.json`. Jejich složky se částečně překrývají s Rise of the Empire.

Názvy, role, navigace a případná úvodní stránka každé kampaně jsou v [constants.js](source/JS/constants.js).

### Obrázky:
v určitých místech lze přidávat obrázky v takovém případě je nutné jejich správně zapsání. Lze přidat více obrázků, stačí je zapsat a rozdělovat pomocí čárky. Obrázky budou ukládány ve složce Images.
> Zápis cesty:
> ```
> Images/složka_A/složka_B/můj_obrazek.png
> ```
> Více obrázků:
>```
> Images/složka_A/složka_B/můj_obrazek.png, Images/složka/obr.jpg
> ```

### Viditelnost a efekty
Tagy piš na samostatný řádek na začátku souboru. Lze je spojit, například `--LYBA----MAGIC--`. Bez tagu role je stránka společná. Více rolí znamená, že stačí jedna z nich. DM vidí všechny záznamy kampaně.

| Zápis | Kdo vidí obsah v Under the Red Glass |
| --- | --- |
| `--DM--` | Jen DM |
| `--ROZALINA--` | Rozalína a DM |
| `--OLTHA--` | Oltha Elingoll a DM |
| `--ANDARNA--` | Andarna a DM |
| `--BIMBO--` | Bimbo Šourek a DM |
| `--FRESA--` | Fresa a DM |
| `--BIMBO----FRESA--` | Bimbo, Fresa a DM |
| `--MAGIC----SCHOLAR----MISSING--` | Všichni, u jména NPC se zobrazí tři ikony |

The Hut má vlastní role: `--HURIN--`, `--NORMANTHOS--`, `--THANIS--`, `--SHAKEL--`, `--BRELLKNOCK--`, `--FERIN--`. Základní karty postav jsou společné. Budoucí osobní poznatky mohou použít tag role. Nové questy, lokace a NPC začínají s tagem `--DM--`; po odhalení všem odstraň jen tento tag (značky efektů ponech), nebo ho nahraď jednou či více hráčskými rolemi. Neodhalené informace v bloku `Player_Info` ponech pro DM, dokud je družina skutečně nezjistí. U přijatého questu nastav `data-status="Probíhající"`, po dokončení `data-status="Splněný"` a po zrušení `data-status="Zrušený"`. Potom spusť generátor pro HUT a publikuj změny. Rozcestník Questy automaticky seskupuje viditelné úkoly podle stavu.

Starší tag `--KAJA--` a odkaz s rolí `KAJA` zůstávají kompatibilní s Andarnou; nové poznámky používají `--ANDARNA--`.

Pro neveřejný odstavec na jinak společné stránce vlož blok bez prázdných řádků. Pro konkrétní postavu nahraď `DM` identifikátorem její role.

```html
<div class="Player_Info" id="DM" data-title="DM · Poznámky k postavě">
Text pro vypravěče
</div>
```

Pro odstavec sdílený více postavami použij místo `id` atribut `data-roles` s identifikátory oddělenými čárkou. Například:

```html
<div class="Player_Info" data-roles="BIMBO,FRESA" data-title="Společné poznámky">
Text pro Bimba, Fresu a DM
</div>
```

> **Viditelnost funguje jen v rozhraní webu.** Kdokoli si může vybrat roli DM nebo otevřít zdrojové soubory na veřejném GitHubu.

U bloku `Day` lze místo čísla dne použít přímo `data-date="28. září"`. Odkazy na jiné zápisky piš relativně k otevřenému souboru, například `[Ugin](NPCs/Ugin.md)`. V bloku `Location` lze uvést `data-npc="Ugin, Lumia Sněhová"`. Jména odpovídají názvům souborů ve složce NPCs bez koncovky.


Tagy efektu:
<table>
  <tr>
    <td><img src="Images/icons/dead.png" width="80"></td>
    <td><strong>--DEAD--</strong><br>Pro postavy, které zemřeli</td>
  </tr>
  <tr>
    <td><img src="Images/icons/craftsman.png" width="80"></td>
    <td><strong>--CRAFTSMAN--</strong><br>Řemeslnící</td>
  </tr>
  <tr>
    <td><img src="Images/icons/cursed.png" width="80"></td>
    <td><strong>--CURSED--</strong><br>Prokletí jakéhokoliv typu</td>
  </tr>
  <tr>
    <td><img src="Images/icons/divine.png" width="80"></td>
    <td><strong>--DIVINE--</strong><br>Bohové, polobohové, božské bytosti</td>
  </tr>
  <tr>
    <td><img src="Images/icons/guard.png" width="80"></td>
    <td><strong>--GUARD--</strong><br>Strážní, vojáci</td>
  </tr>
  <tr>
    <td><img src="Images/icons/healer.png" width="80"></td>
    <td><strong>--HEALER--</strong><br>Léčitelé</td>
  </tr>
  <tr>
    <td><img src="Images/icons/magic.png" width="80"></td>
    <td><strong>--MAGIC--</strong><br>Pro postavy s magickými schopnostmi</td>
  </tr>
  <tr>
    <td><img src="Images/icons/merchant.png" width="80"></td>
    <td><strong>--MERCHANT--</strong><br>Obchodníci</td>
  </tr>
  <tr>
    <td><img src="Images/icons/missing.png" width="80"></td>
    <td><strong>--MISSING--</strong><br>Ztracené postavy</td>
  </tr>
  <tr>
    <td><img src="Images/icons/noble.png" width="80"></td>
    <td><strong>--NOBLE--</strong><br>Šlechtici, výše postavení obyvatelé</td>
  </tr>
  <tr>
    <td><img src="Images/icons/rogue.png" width="80"></td>
    <td><strong>--ROGUE--</strong><br></td>
  </tr>
  <tr>
    <td><img src="Images/icons/scholar.png" width="80"></td>
    <td><strong>--SCHOLAR--</strong><br>Učenec, vzdělaná osoba</td>
  </tr>
  <tr>
    <td><img src="Images/icons/undead.png" width="80"></td>
    <td><strong>--UNDEAD--</strong><br></td>
  </tr>
  <tr>
    <td><img src="Images/icons/warrior.png" width="80"></td>
    <td><strong>--WARRIOR--</strong><br>Válečník</td>
  </tr>
</table>

## Předlohy formátovaných bloků
### Obrázek volně v .md
``` html
<div class="Image_view" style="height: 200px;"
data-img="Images/Elakdet.png,Images/elakdet/domy/dum_11.jpg"
></div>
```
### Player box
``` html
<div class="Player_Info" id="Jmeno hrace">
Odstavec 1
Odstavec 2
</div>
```
### Day tag
``` html
<div class="Day" data-day="1">
    text / jiné tagy
</div>
```
### Lokace
``` html
<div class="Location"
data-name="Nadpis - název lokace"
data-info="Informace o dané lokaci
lze psát na více řádků doku je vše v uvozovkách."
data-img="cesta k obrázku"
data-buildings="
budova 1: dlouhý popis budovy,
budova 2,
budova 3: další popis
"
></div>
```

### NPC
``` html
<div class="NPC"
data-name="Jméno Postavy"
data-race="Rasa"
data-profession="Profese"
data-age="Věk"
data-location="Lokace kde přebývá"
data-info="Informace o postavě"
data-description="Popis postavy"
data-tasks="Seznam úkolů"
data-img="cesta k obrázku"
></div>
```



### Quest
``` html
<div class="Quest"
data-name="Název úkolu"
data-who="Kdo byl zadavatel"
data-where="Kde jsme úkol získalí"
data-reward="Odměna"
data-deadline="Časové omezení do kdy"
data-status="Probíhající"
data-description="Popis questu a veškeré důležité info"
></div>
```
> [!TIP] Stavy
>  - Probíhající
>  - Odložený
>  - Splněný
>  - Propadlý - lze splnit, ale...
>  - Zrušený - už není nutné plnit
