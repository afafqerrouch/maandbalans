// Businessregels (PDF §5: "minimaal twee betekenisvolle businessregels").
// Pure functies: geen database, geen HTML. Zo zijn ze makkelijk te testen.

import type { Categorie, CategorieType, Transactie } from './types.ts';

// ---------- Hulpfunctie ----------------------------------------------------

// Zoek het type (inkomst/uitgave) van een categorie op
export function typeVan(categorieCode: string, categorieen: Categorie[]): CategorieType | undefined {
  return categorieen.find((c) => c.categorie_code === categorieCode)?.type;
}

// ---------- BR-02 Saldo per periode ------------------------------------------

export interface Totalen {
  inkomstenCenten: number;
  uitgavenCenten: number;
  saldoCenten: number; // inkomsten - uitgaven (kan negatief zijn)
}

export function berekenTotalen(transacties: Transactie[], categorieen: Categorie[]): Totalen {
  let inkomstenCenten = 0;
  let uitgavenCenten = 0;

  for (const t of transacties) {
    if (typeVan(t.categorie_code, categorieen) === 'inkomst') {
      inkomstenCenten += t.bedragCenten;
    } else {
      uitgavenCenten += t.bedragCenten;
    }
  }

  return { inkomstenCenten, uitgavenCenten, saldoCenten: inkomstenCenten - uitgavenCenten };
}

// ---------- BR-04 Overschot meenemen naar de volgende maand -------------------
// Wat je in vorige maanden overhield (of tekortkwam), telt mee in de huidige maand.
// We verplaatsen niets in de database: de transacties blijven in hun eigen maand
// staan. We rekenen het overschot telkens opnieuw uit, zo is het altijd juist,
// ook als je later nog een transactie van een oude maand wijzigt of wist.

export interface Beschikbaar {
  overgedragenCenten: number; // saldo van alle maanden vóór deze maand (kan negatief zijn)
  maandSaldoCenten: number;   // saldo van enkel deze maand (BR-02)
  beschikbaarCenten: number;  // overgedragen + deze maand
}

export function berekenBeschikbaar(
  eerdereTransacties: Transactie[],
  transactiesDezeMaand: Transactie[],
  categorieen: Categorie[],
): Beschikbaar {
  const overgedragenCenten = berekenTotalen(eerdereTransacties, categorieen).saldoCenten;
  const maandSaldoCenten = berekenTotalen(transactiesDezeMaand, categorieen).saldoCenten;
  return { overgedragenCenten, maandSaldoCenten, beschikbaarCenten: overgedragenCenten + maandSaldoCenten };
}

// ---------- BR-01 Budgetbewaking -----------------------------------------------

export const WAARSCHUWING_VANAF_PROCENT = 80;

export type BudgetStatus = 'ok' | 'waarschuwing' | 'overschreden';

export interface BudgetResultaat {
  verbruiktCenten: number;
  procent: number; // afgerond op 1 cijfer na de komma, enkel om te tonen
  status: BudgetStatus;
}

// Status: onder 80 % = ok, 80 % tot onder 100 % = waarschuwing, 100 % of meer = overschreden.
// We vergelijken met centen (gehele getallen), niet met het afgeronde procent.
export function budgetStatus(verbruiktCenten: number, budgetCenten: number): BudgetResultaat {
  let status: BudgetStatus = 'ok';
  if (verbruiktCenten >= budgetCenten) {
    status = 'overschreden';
  } else if (verbruiktCenten * 100 >= budgetCenten * WAARSCHUWING_VANAF_PROCENT) {
    status = 'waarschuwing';
  }
  const procent = Math.round((verbruiktCenten * 1000) / budgetCenten) / 10;
  return { verbruiktCenten, procent, status };
}

// Som van de uitgaven van 1 categorie in de gegeven transacties
export function verbruikVoorCategorie(transacties: Transactie[], categorieCode: string): number {
  return transacties
    .filter((t) => t.categorie_code === categorieCode)
    .reduce((som, t) => som + t.bedragCenten, 0);
}

// ---------- BR-03 Controle bij invoer -------------------------------------------

export interface Overschrijding {
  overschrijdt: boolean;
  tekortCenten: number; // hoeveel boven het budget (0 als het past)
}

// Past een nieuwe uitgave nog in het budget? Exact het budget bereiken mag.
export function controleerOverschrijding(
  budgetCenten: number,
  reedsVerbruiktCenten: number,
  nieuwBedragCenten: number,
): Overschrijding {
  const totaal = reedsVerbruiktCenten + nieuwBedragCenten;
  const overschrijdt = totaal > budgetCenten;
  return { overschrijdt, tekortCenten: overschrijdt ? totaal - budgetCenten : 0 };
}

// ---------- Uitgaven per categorie (dashboard) -----------------------------------

export interface CategorieTotaal {
  categorie: Categorie;
  totaalCenten: number;
}

export function uitgavenPerCategorie(transacties: Transactie[], categorieen: Categorie[]): CategorieTotaal[] {
  return categorieen
    .filter((c) => c.type === 'uitgave')
    .map((c) => ({ categorie: c, totaalCenten: verbruikVoorCategorie(transacties, c.categorie_code) }))
    .filter((r) => r.totaalCenten > 0)
    .sort((a, b) => b.totaalCenten - a.totaalCenten);
}
