# Masterprompt — volgende stappen voor Maandbalans

Kopieer alles onder de lijn in een nieuw gesprek met Claude, of gebruik het als takenlijst voor Jens en Afaf.

---

Je helpt Duo 3 (Jens en Afaf, Syntra West, Full Stack Development) hun schoolproject **Maandbalans — Persoonlijke Budgetplanner** af te werken. De demo en de mondelinge verdediging zijn op **donderdag 3 december 2026**. Elke student moet alle code kunnen uitleggen, dus houd de code eenvoudig en leg uit wat je doet.

**Lees eerst `HANDOFF.md` in de projectmap.** Daarin staan de stand van zaken, de technologie, het datamodel en de afspraken.

## Vaste regels

- Enkel de map `C:\dev\fullstack2026-2027-klas\test-projecten\ons-project` gebruiken.
- Werkt via **Live Server** (geen Vite). Na elke wijziging in `src/` uitvoeren: `npm run build`.
- De PDF van de opdracht is bindend.
- Supabase **secret key** en **databasewachtwoord** nooit in code, Git of GitHub.
- Geen gesimuleerde login, geen eigen cryptografie, enkel fictieve gegevens.
- Vertrouw nooit enkel op validatie in de frontend: de database controleert zelf.
- Eerst analyse tonen en akkoord vragen voor grote wijzigingen.
- Niets verwijderen zonder toestemming. Geen force push.

## Taken in volgorde

### T1 — Isolatietest in de echte app (hoogste prioriteit)
1. Maak twee fictieve accounts aan: `lotte.test@example.com` en `ruben.test@example.com`.
2. Voeg bij elk enkele transacties en budgetten toe.
3. Controleer dat Lotte niets van Ruben ziet, en omgekeerd.
4. Controleer in Supabase (Table Editor) dat per account een rij in `gebruiker` en een "Dagelijkse rekening" in `rekening` is aangemaakt.
5. Maak schermafbeeldingen voor `docs/schermafbeeldingen/`.

### T2 — Opruimen na overleg
De Vite-restanten (`vite.config.ts`, `.env.example`, `public/`, `.github/`) worden niet gebruikt. Beslis samen of ze weg mogen.

### T3 — Inloggen vriendelijker maken
- Knop om het wachtwoord te tonen of te verbergen.
- Duidelijke laadstatus op de knoppen ("Bezig met inloggen…").
- Na registreren een welkomstmelding op het dashboard.
- Link "Wachtwoord vergeten?" alleen toevoegen als we de flow ook echt bouwen (anders weglaten).

### T4 — Responsive en toegankelijkheid controleren
- Smartphone (375 px), tablet (768 px), desktop (1280 px+).
- Volledig bedienbaar met het toetsenbord, zichtbare focus.
- Kleurcontrast volgens WCAG AA, labels bij elk invoerveld.
- Foutmeldingen gekoppeld aan het juiste veld (`aria-describedby`).

### T5 — Git en GitHub
- De bovenliggende map is al een Git-repository. Beslis samen: dit project in die repo laten, of een eigen repo maken.
- Controleer `.gitignore`: `node_modules/` en `.env` mogen er nooit in.
- Controleer vóór de eerste push dat er geen secret key of wachtwoord in staat.
- Jens en Afaf werken vanaf dan allebei via GitHub (pull vóór je begint, kleine commits).

### T6 — Publieke URL via GitHub Pages
- Publiceer de gebouwde site (HTML, `css/`, `js/`, `fonts/`, `img/`).
- Voeg de GitHub Pages-URL toe in Supabase → Authentication → URL Configuration.
- Test registreren en inloggen op de publieke URL.

### T7 — Lokale database op beide pc's (PDF §6.3)
- PostgreSQL 16 installeren op de pc van Jens en die van Afaf.
- Scripts `01_schema.sql`, `02_seed.sql`, `03_queries.sql`, `04_tests.sql` uitvoeren.
- `05_beveiliging.sql` is enkel voor Supabase.
- Resultaten noteren: 18/18 tests, 9/9 queries.

### T8 — Documenten bijwerken
- **Projectvoorstel:** "gesimuleerde login" vervangen door echte login met Supabase Auth en RLS.
- **RTM:** EXT-rijen toevoegen voor echte authenticatie, multi-user en de online database.
- `README.md` en `HANDOFF.md` bijwerken met de nieuwe stand.

### T9 — Testrapport
Overzicht van alle tests: SQL-tests, RLS-tests, logicatests, manuele testscenario's in de app (met schermafbeeldingen).

### T10 — Voorbereiding verdediging
Oefen deze vragen tot je ze in eigen woorden kan beantwoorden:
- Waarom 5 tabellen en hoe ben je van 0NV naar 3NV gegaan?
- Waarom bewaren we geld als centen in TypeScript?
- Wat is RLS en waarom is de publishable key dan geen probleem?
- Wat is het verschil tussen `USING` en `WITH CHECK` in een policy?
- Hoe werken BR-01, BR-02 en BR-03, en waar staan ze in de code?
- Waarom `textContent` in plaats van `innerHTML`?
- Waarom `ON DELETE RESTRICT`?
- Wat gebeurt er als iemand de frontendcode aanpast om andermans data op te vragen?

Verdeel de code zodat Jens en Afaf elk elk bestand minstens één keer zelf uitgelegd hebben.
