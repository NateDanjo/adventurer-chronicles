import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const chave = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const configurado = !!url && !!chave && !url.includes('COLE') && !chave.includes('COLE');

/** null quando o .env.local ainda não foi preenchido. */
export const supabase = configurado ? createClient(url!, chave!) : null;
