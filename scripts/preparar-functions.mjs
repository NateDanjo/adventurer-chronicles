// Empacota a engine (com os JSON da config dentro) num arquivo só, para a Edge Function importar.
// Uso: npm run functions:preparar   (roda sozinho antes do deploy do servidor)
import { build } from 'esbuild';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');

await build({
  entryPoints: [join(raiz, 'engine', 'src', 'index.ts')],
  outfile: join(raiz, 'supabase', 'functions', '_shared', 'engine', 'index.js'),
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  banner: { js: '// GERADO por scripts/preparar-functions.mjs. Não edite: mude engine/src e rode de novo.' },
});
console.log('[functions] engine empacotada em supabase/functions/_shared/engine/index.js');
