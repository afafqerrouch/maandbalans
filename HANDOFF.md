# HANDOFF — Maandbalans (Persoonlijke Budgetplanner)

Duo 3: Jens en Afaf · Syntra West, Full Stack Development
Projectdagen 30 nov – 2 dec 2026 · Demo en mondelinge verdediging: **donderdag 3 december 2026**
Laatste update: maandag 30 november 2026, 22:00

---

## 1. Stand van zaken in één oogopslag

| Onderdeel | Status |
| --- | --- |
| Frontend (8 pagina's, HTML + TypeScript + Tailwind) | Klaar, werkt via Live Server en online |
| Echte login (Supabase Auth) | Klaar, getest: registreren + inloggen + dashboard met echte data |
| Online database (Supabase, 6 tabellen, RLS aan) | Klaar, scripts 01 + 05 + 06 uitgevoerd |
| Lokale database (PostgreSQL 16, scripts 01–04) | Scripts klaar, nog te testen op beide pc's |
| Isolatietest met 2 accounts in de echte app | **Nog te doen** |
| GitHub + GitHub Pages (publieke URL) | **Nog te doen** |
| Documenten (projectvoorstel, RTM) bijwerken | **Nog te doen** |

## 2. De juiste map (belangrijk!)

**Enkel deze map gebruiken:**
`C:\dev\fullstack2026-2027-klas\test-projecten\ons-project`

- `C:\dev\fullstack2026-2027-klas\ons-project` is een **oude Vite-versie**. Niet gebruiken.
- Op 30 nov rond 19:08 werd de Vite-versie per ongeluk terug in de juiste map gezet. De Live Server-versie is daarna hersteld. De Vite-restanten (`vite.config.ts`, `.env.example`, `public/`, `.github/`) staan er nog maar worden **niet** gebruikt. Ze mogen weg na overleg.
- Jens: werk met deze versie, niet met een oudere kopie.

## 3. Opstarten

1. Open de map in VS Code.
2. Rechtsklik `index.html` → **Open with Live Server** → http://127.0.0.1:5500
3. Code aangepast in `src/`? Dan opnieuw bouwen:
   ```
   npm install        (eenmalig)
   npm run build      (tsc: src → js, Tailwind: src/style.css → css/style.css)
   ```
   Tijdens het werken: `npm run watch:ts` en `npm run watch:css` in twee terminals.

Live Server toont enkel de **gebouwde** bestanden in `js/` en `css/`. Wie enkel `src/` aanpast zonder te bouwen, ziet geen verschil.

## 4. Technologie

- **HTML** — 8 pagina's: `index`, `login`, `registreren`, `contact` (publiek) en `dashboard`, `transacties`, `budgetten`, `rekeningen` (na login)
- **TypeScript 7 (strict)** — `src/` wordt door `tsc` vertaald naar `js/`
- **Tailwind CSS v4** — via `@tailwindcss/cli`, eigen kleuren in `src/style.css`
- **supabase-js 2.120** — gebundeld in `js/vendor/supabase.js`, gekoppeld met een `importmap` in elke HTML-pagina
- **Lettertype Anton** — lokaal in `fonts/` (OFL-licentie)
- Geen Vite, geen framework

## 5. Supabase

| Instelling | Waarde |
| --- | --- |
| Projectnaam | ons-project (account van Afaf, gratis plan) |
| Regio | West EU (Ireland) |
| Project URL | `https://kdewozygfxbbuequnvmt.supabase.co` |
| Publishable key | staat in `src/config.ts` en `js/config.js` (mag publiek) |
| Secret key | **nergens gebruikt, nooit in het project** |
| Databasewachtwoord | gekozen door Afaf, **staat niet in het project** |
| Confirm email | **uit** (nieuwe gebruikers kunnen meteen inloggen) |
| Minimum wachtwoordlengte | **8** (zelfde als onze eigen validatie) |
| Uitgevoerde scripts | `database/01_schema.sql` en `database/05_beveiliging.sql` |

Gecontroleerd: 6 tabellen met RLS aan, 16 categorieën (na `07_overdracht.sql`), contactbericht enkel INSERT (live getest: sturen 201, lezen 401).

**Waarom is de publishable key geen probleem?** De sleutel staat in elke browser, dus iedereen kan hem zien. Wat iemand ermee mag doen, bepaalt de database zelf via Row Level Security: elke rij wordt gecontroleerd met `auth.uid()`, zodat je enkel je eigen rijen ziet en wijzigt.

## 6. Datamodel (3NV)

Vijf tabellen, genormaliseerd van 0NV naar 3NV volgens de methode van het Roast & Co-voorbeeld:

| Tabel | Inhoud | Belangrijkste sleutels |
| --- | --- | --- |
| `gebruiker` | profiel (voornaam, achternaam, e-mail) | PK = id van Supabase Auth |
| `rekening` | rekeningen per gebruiker | FK → gebruiker |
| `categorie` | 7 vaste categorieën (inkomst/uitgave) | gedeeld, enkel lezen |
| `transactie` | bedrag, datum, omschrijving | FK → rekening, FK → categorie |
| `budget` | maandbudget per categorie | FK → gebruiker, FK → categorie |

- Geld: `NUMERIC(10,2)` in SQL, gehele **centen** in TypeScript (geen afrondingsfouten).
- Sleutels: `GENERATED ALWAYS AS IDENTITY`.
- Alle foreign keys: `ON DELETE RESTRICT` (niets verdwijnt ongemerkt).

## 7. Businessregels

| Regel | Wat | Waar in de code |
| --- | --- | --- |
| BR-01 | Budgetstatus: < 80 % OK, 80 % tot < 100 % "bijna op", ≥ 100 % overschreden | `src/lib/budgetregels.ts` → `budgetStatus` |
| BR-02 | Saldo per maand = inkomsten − uitgaven | `berekenTotalen` |
| BR-03 | Bevestiging vragen vóór een uitgave het budget overschrijdt (exact op het budget komen mag) | `controleerOverschrijding`, gebruikt in `src/pagina/transacties.ts` |
| BR-04 | Overschot van de vorige maand overzetten met een knop op het dashboard (enkel als de gebruiker wil): 2 transacties OVN/OVV in 1 opdracht; vorige maand → € 0, rekeningsaldo blijft gelijk; ongedaan maken kan | `teOverdragen`, `maakOverdracht`, `zoekPartner`; knop in `src/pagina/dashboard.ts` |

## 8. Code-overzicht (`src/`)

| Bestand | Rol |
| --- | --- |
| `config.ts` | Supabase URL + publishable key |
| `lib/supabase.ts` | maakt de Supabase-client, controleert of de config ingevuld is |
| `lib/auth.ts` | registreren, inloggen (1 algemene foutmelding), uitloggen, `vereisLogin` |
| `lib/data.ts` | alle databasecalls (CRUD), vertaalt databasefouten naar duidelijke meldingen |
| `lib/validatie.ts` | controles van formulieren (de database controleert ook nog eens) |
| `lib/geld.ts` | tekst ↔ centen, euro tonen, datumhulp |
| `lib/budgetregels.ts` | BR-01, BR-02, BR-03, BR-04 |
| `lib/ui.ts` | elementen maken met `textContent` (veilig tegen XSS), meldingen, bevestigingsvenster, menubalk |
| `lib/componenten.ts` | herbruikbare blokken: budgetblok, transactierij, lege staat |
| `pagina/*.ts` | één script per pagina |

## 9. Testen

| Test | Resultaat |
| --- | --- |
| `database/04_tests.sql` — integriteit | 24/24 PASS |
| `database/03_queries.sql` — rapportqueries | 11/11 met verwacht resultaat |
| `database/extra/rls_test_lokaal.sql` — isolatie lokaal | 18/18 PASS |
| Logicatests TypeScript | 55/55 PASS |
| Browsertest overschot overzetten | 25/25 PASS |
| Toegankelijkheid senioren | 145/145 PASS |
| Responsief (Playwright, 9 pagina's × 6 breedtes) | 54/54 |
| `tsc` + Tailwind-build | 0 fouten |
| Echte app: registreren + inloggen + dashboard | OK (30 nov, 19:30) |

## 10. Veiligheidsafspraken

- Geen wachtwoorden in onze tabellen (Supabase Auth bewaart ze als bcrypt-hash).
- Secret key en databasewachtwoord **nooit** in code, Git of GitHub.
- Frontendvalidatie is enkel gebruiksgemak; de database controleert altijd zelf (constraints + RLS).
- Enkel **fictieve gegevens** in de demo.
- Geen eigen cryptografie.

## 11. Volgende stappen

Zie `MASTERPROMPT_VOLGENDE_STAPPEN.md`.

## 12. Update 30/11 22:00 — uitbreiding voor echt gebruik

- **Fout opgelost:** transacties worden per blok van 1000 opgehaald (Supabase geeft max. 1000 rijen per vraag). Getest met 2500 transacties.
- **Nieuwe pagina Rekeningen** (`rekeningen.html`, `src/pagina/rekeningen.ts`): toevoegen, wijzigen, verwijderen, saldo per rekening. Verwijderen kan niet zolang er transacties op staan (ON DELETE RESTRICT).
- **Nieuwe pagina Contact en hulp** (`contact.html`, `src/pagina/contact.ts`): bericht in de nieuwe tabel `contactbericht`. Iedereen mag sturen, niemand kan lezen via de app; berichten lezen in Supabase → Table Editor → contactbericht. FAQ voor wachtwoord vergeten en account wissen.
- **7 extra categorieën** (14 in totaal) en knop **"Kopieer van vorige maand"** bij budgetten.
- **Responsief:** hamburgermenu tot 1024 px; homepage zonder zijwaartse scroll op smartphone.
- **Database:** `01_schema.sql` (tabel 6), `02_seed.sql`, `05_beveiliging.sql`, nieuw `06_uitbreiding.sql` (al uitgevoerd in Supabase), tests T19–T23, ISO-14–18, query's Q10–Q11.
- **Documentatie:** 5 PDF's + volledig dossier bijgewerkt (ERD met 6 tabellen, zelfde notatie als Roast & Co).
- **Export naar Excel (CSV)** op de pagina Transacties: exporteert precies de gefilterde lijst; puntkomma-scheiding en komma-decimalen voor Belgische Excel; beveiligd tegen CSV-injectie (`src/lib/export.ts`, tests E01–E04).

## 13. Update 1/12/2026 — overschot overzetten (BR-04)

- Dashboard: blok **Overschot overzetten**. Bleef er in de vorige maand iets over, dan kan je het met 1 klik (+ bevestiging) naar de gekozen maand zetten. De vorige maand komt op € 0. Ongedaan maken kan op het dashboard of door de overdracht te verwijderen op de transactiepagina (beide helften gaan samen weg).
- Database: 2 nieuwe categorieën OVV (inkomst) en OVN (uitgave) via `database/07_overdracht.sql` (ook toegevoegd aan `02_seed.sql` en `05_beveiliging.sql`). Geen nieuwe tabel, het ERD verandert niet.
- Overdrachten tellen niet mee in "Inkomsten", "Uitgaven" of "Uitgaven per categorie", enkel in het saldo. Je kan ze niet kiezen in het transactie- of budgetformulier.

## 14. Update 1/12/2026 — lege keuzelijsten na een push (cache)

- Fout: na een push bleef de transactiepagina leeg (geen categorieën, geen rekeningen). Oorzaak: de browser combineerde een nieuw `transacties.js` met een bewaard (gecachet) oud `budgetregels.js` → `does not provide an export named 'isOverdracht'` → de pagina stopte.
- Oplossing: `npm run build` voert nu ook `tools/versies.mjs` uit. Elk JS- en CSS-bestand krijgt een versie (`?v=` + vingerafdruk van de inhoud) in de import map en in `<script>`/`<link>` van elke pagina. Verandert een bestand, dan verandert zijn versie en haalt de browser het nieuwe bestand.
- Belangrijk: altijd `npm run build` doen vóór je commit, anders kloppen de versies niet met de bestanden.

## 15. Update 1/12/2026 — toegankelijk voor senioren (WCAG)

- **Tekstgrootte zelf kiezen:** knoppen **A− / A+** in de bovenbalk van elke pagina (100 % → 112,5 → 125 → 137,5 → 150 %). Standaard normaal (16 px). De keuze wordt bewaard in de browser (localStorage `maandbalans-tekstgrootte`) en geldt op alle pagina's; een klein script in de `<head>` past ze toe vóór de pagina getekend wordt. Code: `tekstgrootteKnoppen()` in `src/lib/ui.ts`. Geen `text-xs` meer.
- **Grote klikvlakken:** alle knoppen, menulinks en velden zijn minstens 44 px hoog (WCAG 2.5.5).
- **Toon wachtwoord:** knop "Toon / Verberg" naast elk wachtwoordveld (inloggen, registreren) — `wachtwoordKnoppen()` in `src/lib/ui.ts`.
- **Vorige / volgende maand:** pijlknoppen rond het maandveld op dashboard, budgetten en transacties — `maandKnoppen()` in `src/lib/ui.ts`.
- Getest met `test_senior.py` (Playwright): 8 pagina's × 2 schermbreedtes × 2 tekstgroottes (100 % en 150 %) gemeten (kleinste letter, hoogte van elke knop, geen horizontale scroll, A−/A+ aanwezig) + A−/A+ (grenzen, onthouden) + toon wachtwoord + maandknoppen: 145/145 PASS.

