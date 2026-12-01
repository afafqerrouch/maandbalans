// Dashboard: statistieken van de gekozen maand, berekend uit de opgeslagen
// gegevens van de ingelogde gebruiker (niets is vast ingetypt).
import { vereisLogin } from '../lib/auth.ts';
import { haalBudgetten, haalCategorieen, haalTransacties } from '../lib/data.ts';
import { berekenBeschikbaar, berekenTotalen, budgetStatus, typeVan, uitgavenPerCategorie, verbruikVoorCategorie } from '../lib/budgetregels.ts';
import { budgetBlok, legeStaat, transactieRij } from '../lib/componenten.ts';
import { eersteDag, eersteDagVolgendeMaand, huidigeMaand, toonEuro, toonMaand } from '../lib/geld.ts';
import { controleerConfiguratie, el, toonKop, toonLaadFout, zoek } from '../lib/ui.ts';
import type { Categorie } from '../lib/types.ts';

let categorieen: Categorie[] = [];

// Toon een bedrag met + of − ervoor, rood als het negatief is
function zetBedrag(vak: HTMLElement, centen: number): void {
  vak.textContent = (centen > 0 ? '+ ' : '') + toonEuro(centen);
  vak.classList.toggle('text-fout', centen < 0);
}

async function toonMaandOverzicht(maand: string): Promise<void> {
  zoek('maand-naam').textContent = toonMaand(maand);

  const [transacties, eerdereTransacties, budgetten] = await Promise.all([
    haalTransacties(eersteDag(maand), eersteDagVolgendeMaand(maand)),
    haalTransacties(undefined, eersteDag(maand)), // alles vóór deze maand (BR-04)
    haalBudgetten(eersteDag(maand)),
  ]);

  // Kaarten: inkomsten en uitgaven van deze maand (BR-02)
  const totalen = berekenTotalen(transacties, categorieen);
  zoek('kaart-inkomsten').textContent = toonEuro(totalen.inkomstenCenten);
  zoek('kaart-uitgaven').textContent = toonEuro(totalen.uitgavenCenten);

  // Beschikbaar saldo = saldo deze maand + wat over is van vorige maanden (BR-04)
  const b = berekenBeschikbaar(eerdereTransacties, transacties, categorieen);
  const saldo = zoek('kaart-saldo');
  saldo.textContent = toonEuro(b.beschikbaarCenten);
  saldo.classList.toggle('text-fout', b.beschikbaarCenten < 0);
  saldo.classList.toggle('text-accent', b.beschikbaarCenten >= 0);
  zetBedrag(zoek('kaart-maandsaldo'), b.maandSaldoCenten);
  zetBedrag(zoek('kaart-overgedragen'), b.overgedragenCenten);
  zoek('saldo-waarschuwing').classList.toggle('hidden', b.maandSaldoCenten >= 0);

  // Budgetten met status (BR-01)
  const uitgaven = transacties.filter((t) => typeVan(t.categorie_code, categorieen) === 'uitgave');
  const budgetLijst = zoek('budget-lijst');
  budgetLijst.replaceChildren(
    ...budgetten.map((b) => {
      const naam = categorieen.find((c) => c.categorie_code === b.categorie_code)?.categorienaam ?? b.categorie_code;
      return budgetBlok(naam, b.budgetCenten, budgetStatus(verbruikVoorCategorie(uitgaven, b.categorie_code), b.budgetCenten));
    }),
  );
  if (budgetten.length === 0) {
    budgetLijst.replaceChildren(
      legeStaat('Nog geen budget voor deze maand', 'Stel een budget in om te zien hoeveel er nog over is.', el('a', { klasse: 'knop-secundair text-sm', tekst: 'Budget instellen', attrs: { href: 'budgetten.html' } })),
    );
  }

  // Uitgaven per categorie (balk t.o.v. de grootste categorie)
  const perCategorie = uitgavenPerCategorie(transacties, categorieen);
  const grootste = perCategorie[0]?.totaalCenten ?? 1;
  const categorieLijst = zoek('categorie-lijst');
  categorieLijst.replaceChildren(
    ...perCategorie.map(({ categorie, totaalCenten }) =>
      el('li', { klasse: 'space-y-1.5' }, [
        el('div', { klasse: 'flex justify-between gap-3 text-sm' }, [
          el('span', { tekst: categorie.categorienaam }),
          el('span', { klasse: 'tabular-nums text-grijs', tekst: toonEuro(totaalCenten) }),
        ]),
        el('div', { klasse: 'balk' }, [el('div', { klasse: 'balk-vulling bg-accent/80', attrs: { style: `width: ${(totaalCenten / grootste) * 100}%` } })]),
      ]),
    ),
  );
  if (perCategorie.length === 0) {
    categorieLijst.replaceChildren(legeStaat('Nog geen uitgaven', `Er zijn geen uitgaven in ${toonMaand(maand)}.`));
  }

  // Laatste 5 transacties van de maand
  const recentLijst = zoek('recent-lijst');
  recentLijst.replaceChildren(
    ...transacties.slice(0, 5).map((t) => transactieRij(t, categorieen.find((c) => c.categorie_code === t.categorie_code))),
  );
  if (transacties.length === 0) {
    recentLijst.replaceChildren(
      legeStaat('Nog geen transacties', `Voeg je eerste inkomst of uitgave van ${toonMaand(maand)} toe.`, el('a', { klasse: 'knop text-sm', tekst: '+ Transactie', attrs: { href: 'transacties.html' } })),
    );
  }
}

async function start(): Promise<void> {
  if (!controleerConfiguratie()) return;
  try {
    const { profiel } = await vereisLogin();
    toonKop('dashboard', profiel);
    categorieen = await haalCategorieen();

    const maandVeld = zoek<HTMLInputElement>('maand');
    maandVeld.value = huidigeMaand();
    maandVeld.addEventListener('change', () => {
      if (maandVeld.value) toonMaandOverzicht(maandVeld.value).catch(toonLaadFout);
    });
    await toonMaandOverzicht(maandVeld.value);
  } catch (fout) {
    toonLaadFout(fout);
  }
}

void start();
