// RNG determinístico: a mesma semente sempre dá o mesmo resultado.
// Cada parte da missão (hp, ouro, drops...) usa um fluxo próprio, derivado da semente + um rótulo.
// Assim, adicionar um sorteio novo numa parte não muda os resultados das outras.

/** Hash FNV-1a de 32 bits. */
function hash(texto: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export interface Rng {
  /** Número em [0, 1). */
  (): number;
  /** Inteiro entre min e max, inclusive. */
  inteiro(min: number, max: number): number;
}

/** mulberry32 */
export function criarRng(semente: number, rotulo = ''): Rng {
  let a = hash(`${semente >>> 0}:${rotulo}`);
  const proximo = (() => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }) as Rng;
  proximo.inteiro = (min, max) => min + Math.floor(proximo() * (max - min + 1));
  return proximo;
}

/** Semente nova (o servidor sorteia ao iniciar a missão). */
export const novaSemente = () => Math.floor(Math.random() * 4294967296) >>> 0;
