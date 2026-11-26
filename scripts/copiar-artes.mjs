// Copia as artes de ../Arts para web/public/assets, convertendo para WebP.
// Uso: npm run artes   (roda sozinho antes de "npm run dev" e "npm run build")
// Só reconverte o que mudou. Se ../Arts não existir (ex.: num servidor), só avisa.
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const ARTS = join(raiz, '..', 'Arts');
const DESTINO = join(raiz, 'web', 'public', 'assets');

// origem (dentro de ../Arts) → pasta em assets/, com largura máxima em px (tamanho do arquivo, não do jogo)
const GRUPOS = [
  { de: 'Equipement/PNG', para: 'equipamento', largura: 512 },
  { de: 'Icons/PNG', para: 'icones', largura: 256 },
  { de: 'Background', para: 'cenario', largura: 2560 },
  { de: 'Map', para: 'mapa', largura: 2560 },
];
const EXT = new Set(['.png', '.jpg', '.jpeg', '.webp']);

const nomeLimpo = (arquivo) =>
  basename(arquivo, extname(arquivo))
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

if (!existsSync(ARTS)) {
  console.warn(`[artes] Pasta ${ARTS} não encontrada. Pulando.`);
  process.exit(0);
}

let novas = 0, iguais = 0;
for (const g of GRUPOS) {
  const pasta = join(ARTS, g.de);
  if (!existsSync(pasta)) { console.warn(`[artes] Falta ${g.de}`); continue; }
  const saida = join(DESTINO, g.para);
  mkdirSync(saida, { recursive: true });
  for (const arq of readdirSync(pasta)) {
    if (!EXT.has(extname(arq).toLowerCase())) continue;
    const de = join(pasta, arq);
    const para = join(saida, `${nomeLimpo(arq)}.webp`);
    if (existsSync(para) && statSync(para).mtimeMs >= statSync(de).mtimeMs) { iguais++; continue; }
    await sharp(de)
      .resize({ width: g.largura, withoutEnlargement: true })
      .webp({ quality: 86, alphaQuality: 100 })
      .toFile(para);
    novas++;
    console.log(`[artes] ${g.de}/${arq} → assets/${g.para}/${basename(para)}`);
  }
}
console.log(`[artes] ${novas} convertidas, ${iguais} já em dia.`);
