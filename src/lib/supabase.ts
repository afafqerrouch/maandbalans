// Eén gedeelde verbinding met Supabase voor de hele app.
// De URL en de publishable key staan in src/config.ts.
// Die key mag publiek zijn: wat iemand mag zien, beslist RLS in de database.
//
// '@supabase/supabase-js' wordt in de browser gevonden via de <script type="importmap">
// in elke HTML-pagina; die wijst naar js/vendor/supabase.js (een lokale kopie).

import { createClient } from '@supabase/supabase-js';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../config.ts';

// Zijn de instellingen ingevuld? Zo niet, dan toont de app een duidelijke uitleg.
export const isGeconfigureerd =
  SUPABASE_URL.startsWith('https://') && !SUPABASE_URL.includes('jouw-project') && !SUPABASE_PUBLISHABLE_KEY.includes('xxxx');

export const supabase = createClient(isGeconfigureerd ? SUPABASE_URL : 'https://niet-ingesteld.invalid', SUPABASE_PUBLISHABLE_KEY);
