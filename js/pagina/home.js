// Publieke startpagina. Wie al ingelogd is, krijgt een knop naar het dashboard.
import { isGeconfigureerd } from '../lib/supabase.js';
import { isIngelogd } from '../lib/auth.js';
import { el, zoek } from '../lib/ui.js';
async function start() {
    if (!isGeconfigureerd || !(await isIngelogd()))
        return;
    zoek('account-links').replaceChildren(el('a', { klasse: 'knop text-sm', tekst: 'Naar je dashboard', attrs: { href: 'dashboard.html' } }));
    zoek('hero-knoppen').replaceChildren(el('a', { klasse: 'knop', tekst: 'Naar je dashboard', attrs: { href: 'dashboard.html' } }));
}
void start();
