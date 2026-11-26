// Ações da Oficina: pedir um craft e cancelar. O servidor confere tudo; a tela só pede.

import { config, receita as receitaCfg, type ReceitaCfg } from './config';
import { ErroJogo, sincronizar, addMaterial, ocupacaoBolsa, type ResultadoAcao } from './acoes';
import { comecarCraft, ehEquipamento, ehFerramenta, empilha, ouroDoPedido, type CraftNaFila, type QuemFaz } from './oficina';
import type { CtxAcao, EstadoHeroi } from './heroi';

const O = config.oficina;

/** Por que não dá para fazer (null = pode). Mesma regra na prévia da tela e no servidor. */
export function travaDoCraft(h: EstadoHeroi, r: ReceitaCfg, qtd: number, quem: QuemFaz): string | null {
  if (quem === 'voce' && (h.oficios[r.oficio]?.nivel ?? 1) < r.nivel) return 'nivel_oficio';
  if (quem === 'mestre' && !h.receitas.includes(r.id)) return 'sem_receita';
  if (!Number.isInteger(qtd) || qtd < 1 || qtd > (empilha(r) ? O.fila.maxPorPedido : 1)) return 'valor_invalido';
  if (ehFerramenta(r.resultado) && ((h.materiais[r.resultado] ?? 0) > 0 || h.oficina.some((c) => c.receita === r.id))) return 'ja_tem';
  for (const [m, q] of Object.entries(r.materiais)) if ((h.materiais[m] ?? 0) < q * qtd) return 'sem_material';
  if (h.ouro < ouroDoPedido(r, qtd, quem)) return 'sem_ouro';
  if (h.oficina.length >= O.fila.espacos) return 'fila_oficina_cheia';
  if (ehEquipamento(r.resultado)) {
    const reservados = h.oficina.filter((c) => ehEquipamento(receitaCfg(c.receita).resultado)).reduce((t, c) => t + c.qtd, 0);
    if (ocupacaoBolsa(h) + reservados + qtd * r.qtd > h.espacosBolsa) return 'bolsa_cheia';
  }
  return null;
}

/** Pede um craft: paga materiais e ouro agora e entra na fila da oficina. */
export function criarItem(estado: EstadoHeroi, receitaId: string, qtd: number, quem: QuemFaz, ctx: CtxAcao): ResultadoAcao {
  const { estado: h, diario } = sincronizar(estado, ctx);
  let r: ReceitaCfg;
  try {
    r = receitaCfg(receitaId);
  } catch {
    throw new ErroJogo('receita_inexistente');
  }
  if (quem !== 'voce' && quem !== 'mestre') throw new ErroJogo('valor_invalido');
  const trava = travaDoCraft(h, r, qtd, quem);
  if (trava) throw new ErroJogo(trava as ConstructorParameters<typeof ErroJogo>[0]);

  for (const [m, q] of Object.entries(r.materiais)) addMaterial(h, m, -q * qtd);
  const ouro = ouroDoPedido(r, qtd, quem);
  h.ouro -= ouro;
  const c: CraftNaFila = { uid: ctx.gerarId(), receita: r.id, qtd, quem, ouroPago: ouro, iniciadaEm: null, terminaEm: null };
  h.oficina.push(c);
  if (h.oficina.length === 1) comecarCraft(c, ctx.agora);
  return { estado: h, diario };
}

/** Cancela um craft (andando ou esperando): devolve tudo. Se era o da vez, o próximo começa agora. */
export function cancelarCraft(estado: EstadoHeroi, uid: string, ctx: CtxAcao): ResultadoAcao {
  const { estado: h, diario } = sincronizar(estado, ctx);
  const i = h.oficina.findIndex((c) => c.uid === uid);
  if (i < 0) throw new ErroJogo('fora_da_oficina');
  const [c] = h.oficina.splice(i, 1);
  const r = receitaCfg(c.receita);
  for (const [m, q] of Object.entries(r.materiais)) addMaterial(h, m, q * c.qtd);
  h.ouro += c.ouroPago;
  if (i === 0 && h.oficina[0]) comecarCraft(h.oficina[0], ctx.agora);
  return { estado: h, diario };
}
