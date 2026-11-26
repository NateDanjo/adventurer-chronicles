// Oficina (craft). Regras puras: o que pode ser feito, quanto custa e o que sai pronto.
// A fila da oficina roda junto com a das missões, uma receita por vez.

import { config, type OficioId, type ReceitaCfg } from './config';

const O = config.oficina;

export type QuemFaz = 'voce' | 'mestre';

export interface NivelOficio {
  nivel: number;
  xp: number;
}

export interface CraftNaFila {
  uid: string;
  receita: string;
  qtd: number;
  quem: QuemFaz;
  /** Ouro pago no pedido (volta inteiro se cancelar). */
  ouroPago: number;
  /** ms, hora do servidor. null enquanto espera. */
  iniciadaEm: number | null;
  terminaEm: number | null;
}

export const OFICIOS = O.oficios.map((o) => o.id) as OficioId[];

export const oficiosIniciais = (): Record<OficioId, NivelOficio> =>
  Object.fromEntries(OFICIOS.map((id) => [id, { nivel: 1, xp: 0 }])) as Record<OficioId, NivelOficio>;

/** XP para passar do nível `nivel` para o próximo. */
export const xpDoOficio = (nivel: number): number => O.xpPorNivel[nivel - 1] ?? Infinity;

/** Soma XP no ofício, subindo de nível quantas vezes der. */
export function ganharXpOficio(atual: NivelOficio, xp: number): NivelOficio & { subiu: number } {
  let { nivel, xp: total } = atual;
  total += xp;
  let subiu = 0;
  while (nivel < O.nivelMaximo && total >= xpDoOficio(nivel)) {
    total -= xpDoOficio(nivel);
    nivel++;
    subiu++;
  }
  if (nivel >= O.nivelMaximo) total = 0;
  return { nivel, xp: total, subiu };
}

export const ehEquipamento = (id: string) => config.itens.some((i) => i.id === id);
export const ehFerramenta = (id: string) => config.ferramentas.some((f) => f.id === id);
/** Consumível e material saem em pilha (quantidade); equipamento e ferramenta, um por pedido. */
export const empilha = (r: ReceitaCfg) => !ehEquipamento(r.resultado) && !ehFerramenta(r.resultado);

export const receitasDoOficio = (oficio: OficioId) => O.receitas.filter((r) => r.oficio === oficio);

export const duracaoCraftMs = (r: ReceitaCfg, qtd: number) => r.minutos * qtd * 60_000;

/** Ouro total de um pedido (o Mestre soma a taxa). */
export const ouroDoPedido = (r: ReceitaCfg, qtd: number, quem: QuemFaz) => (r.ouro + (quem === 'mestre' ? r.taxaMestre : 0)) * qtd;

/** Quantas unidades dá para fazer com o que tem (materiais e ouro). */
export function maximoPossivel(r: ReceitaCfg, materiais: Record<string, number>, ouro: number, quem: QuemFaz): number {
  let n = empilha(r) ? O.fila.maxPorPedido : 1;
  for (const [m, q] of Object.entries(r.materiais)) n = Math.min(n, Math.floor((materiais[m] ?? 0) / q));
  const porUn = ouroDoPedido(r, 1, quem);
  if (porUn > 0) n = Math.min(n, Math.floor(ouro / porUn));
  return Math.max(0, n);
}

/** Começa o craft agora (só o 1º da fila roda). */
export function comecarCraft(c: CraftNaFila, em: number) {
  const r = config.oficina.receitas.find((x) => x.id === c.receita)!;
  c.iniciadaEm = em;
  c.terminaEm = em + duracaoCraftMs(r, c.qtd);
}
