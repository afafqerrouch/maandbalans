// tools/versies.mjs — versienummers achter de JS- en CSS-bestanden zetten.
//
// Probleem: GitHub Pages laat de browser bestanden 10 minuten bewaren (cache).
// Na een nieuwe versie kan de browser dan een NIEUW transacties.js combineren
// met een OUD budgetregels.js uit zijn geheugen. Die passen niet samen en de
// pagina stopt ("does not provide an export named ...").
//
// Oplossing: elk bestand krijgt een versie = de eerste 10 tekens van een
// vingerafdruk (hash) van de inhoud, bv. budgetregels.js?v=3f9a1c02be.
// Verandert de inhoud, dan verandert de versie, dus haalt de browser het
// nieuwe bestand. Verandert ze niet, dan mag de browser het bewaarde gebruiken.
//
// - De import map in elke HTML-pagina koppelt elk JS-bestand aan zijn versie.
//   Zo krijgen ook de imports TUSSEN de modules (../lib/data.js) een versie.
// - <script src="js/pagina/...js"> en <link href="css/style.css"> krijgen ?v=.
//
// Wordt automatisch uitgevoerd door `npm run build` (na tsc en Tailwind).

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const vingerafdruk = (pad) => createHash('sha256').update(readFileSync(pad)).digest('hex').slice(0, 10);

// Alle .js-bestanden onder js/ (ook in submappen)
function jsBestanden(map) {
  return readdirSync(map, { withFileTypes: true }).flatMap((item) => {
    const pad = join(map, item.name);
    if (item.isDirectory()) return jsBestanden(pad);
    return pad.endsWith('.js') ? [pad.replaceAll('\\', '/')] : [];
  });
}

const versies = Object.fromEntries(jsBestanden('js').sort().map((pad) => [pad, vingerafdruk(pad)]));
const cssVersie = vingerafdruk('css/style.css');

const imports = { '@supabase/supabase-js': `./js/vendor/supabase.js?v=${versies['js/vendor/supabase.js']}` };
for (const [pad, v] of Object.entries(versies)) imports[`./${pad}`] = `./${pad}?v=${v}`;
const importmap = `<script type="importmap">\n${JSON.stringify({ imports }, null, 2)
  .split('\n')
  .map((regel) => '      ' + regel)
  .join('\n')}\n    </script>`;

const paginas = readdirSync('.').filter((f) => f.endsWith('.html') && !f.startsWith('google'));
for (const pagina of paginas) {
  const oud = readFileSync(pagina, 'utf8');
  const nieuw = oud
    .replace(/<script type="importmap">[\s\S]*?<\/script>/, importmap)
    .replace(/src="(js\/[^"?]+\.js)(\?v=[^"]*)?"/g, (_, pad) => `src="${pad}?v=${versies[pad]}"`)
    .replace(/href="css\/style\.css(\?v=[^"]*)?"/g, `href="css/style.css?v=${cssVersie}"`);
  if (nieuw !== oud) writeFileSync(pagina, nieuw);
}
console.log(`versies: ${Object.keys(versies).length} JS-bestanden + style.css in ${paginas.length} pagina's`);
