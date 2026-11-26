// Copia as artes de ../Arts/Organizado para web/public/assets, convertendo para WebP.
// Mantém as mesmas pastas (avatares, hud, equipamentos/ladino/..., materiais/...).
// Uso: npm run artes   (roda sozinho antes de "npm run dev" e "npm run build")
// Só reconverte o que mudou. Se a pasta não existir (ex.: num servidor), só avisa.
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const ORIGEM = process.env.ARTS_ORGANIZADO ?? join(raiz, '..', 'Arts', 'Organizado');
const DESTINO = join(raiz, 'web', 'public', 'assets');

// largura máxima (px do arquivo, não do jogo) pela 1ª pasta
const LARGURA = { cenarios: 2560, avatares: 512 };
const PADRAO = 256;
const EXT = new Set(['.png', '.jpg', '.jpeg', '.webp']);

const nomeLimpo = (arquivo) =>
  basename(arquivo, extname(arquivo))
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

if (!existsSync(ORIGEM)) {
  console.warn(`[artes] Pasta ${ORIGEM} não encontrada. Pulando.`);
  process.exit(0);
}

function* arquivos(pasta) {
  for (const nome of readdirSync(pasta)) {
    const p = join(pasta, nome);
    if (statSync(p).isDirectory()) yield* arquivos(p);
    else if (EXT.has(extname(nome).toLowerCase())) yield p;
  }
}

let novas = 0, iguais = 0;
for (const de of arquivos(ORIGEM)) {
  const rel = relative(ORIGEM, dirname(de));
  const saida = join(DESTINO, rel);
  const para = join(saida, `${nomeLimpo(de)}.webp`);
  if (existsSync(para) && statSync(para).mtimeMs >= statSync(de).mtimeMs) { iguais++; continue; }
  mkdirSync(saida, { recursive: true });
  const topo = rel.split(/[\\/]/)[0];
  await sharp(de)
    .resize({ width: LARGURA[topo] ?? PADRAO, withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 100 })
    .toFile(para);
  novas++;
}
console.log(`[artes] ${novas} convertidas, ${iguais} já em dia.`);
