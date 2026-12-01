// Businessregels (PDF §5: "minimaal twee betekenisvolle businessregels").
// Pure functies: geen database, geen HTML. Zo zijn ze makkelijk te testen.
// ---------- Hulpfunctie ----------------------------------------------------
// Zoek het type (inkomst/uitgave) van een categorie op
export function typeVan(categorieCode, categorieen) {
    return categorieen.find((c) => c.categorie_code === categorieCode)?.type;
}
export function berekenTotalen(transacties, categorieen) {
    let inkomstenCenten = 0;
    let uitgavenCenten = 0;
    for (const t of transacties) {
        if (typeVan(t.categorie_code, categorieen) === 'inkomst') {
            inkomstenCenten += t.bedragCenten;
        }
        else {
            uitgavenCenten += t.bedragCenten;
        }
    }
    return { inkomstenCenten, uitgavenCenten, saldoCenten: inkomstenCenten - uitgavenCenten };
}
export function berekenBeschikbaar(eerdereTransacties, transactiesDezeMaand, categorieen) {
    const overgedragenCenten = berekenTotalen(eerdereTransacties, categorieen).saldoCenten;
    const maandSaldoCenten = berekenTotalen(transactiesDezeMaand, categorieen).saldoCenten;
    return { overgedragenCenten, maandSaldoCenten, beschikbaarCenten: overgedragenCenten + maandSaldoCenten };
}
// ---------- BR-01 Budgetbewaking -----------------------------------------------
export const WAARSCHUWING_VANAF_PROCENT = 80;
// Status: onder 80 % = ok, 80 % tot onder 100 % = waarschuwing, 100 % of meer = overschreden.
// We vergelijken met centen (gehele getallen), niet met het afgeronde procent.
export function budgetStatus(verbruiktCenten, budgetCenten) {
    let status = 'ok';
    if (verbruiktCenten >= budgetCenten) {
        status = 'overschreden';
    }
    else if (verbruiktCenten * 100 >= budgetCenten * WAARSCHUWING_VANAF_PROCENT) {
        status = 'waarschuwing';
    }
    const procent = Math.round((verbruiktCenten * 1000) / budgetCenten) / 10;
    return { verbruiktCenten, procent, status };
}
// Som van de uitgaven van 1 categorie in de gegeven transacties
export function verbruikVoorCategorie(transacties, categorieCode) {
    return transacties
        .filter((t) => t.categorie_code === categorieCode)
        .reduce((som, t) => som + t.bedragCenten, 0);
}
// Past een nieuwe uitgave nog in het budget? Exact het budget bereiken mag.
export function controleerOverschrijding(budgetCenten, reedsVerbruiktCenten, nieuwBedragCenten) {
    const totaal = reedsVerbruiktCenten + nieuwBedragCenten;
    const overschrijdt = totaal > budgetCenten;
    return { overschrijdt, tekortCenten: overschrijdt ? totaal - budgetCenten : 0 };
}
export function uitgavenPerCategorie(transacties, categorieen) {
    return categorieen
        .filter((c) => c.type === 'uitgave')
        .map((c) => ({ categorie: c, totaalCenten: verbruikVoorCategorie(transacties, c.categorie_code) }))
        .filter((r) => r.totaalCenten > 0)
        .sort((a, b) => b.totaalCenten - a.totaalCenten);
}
