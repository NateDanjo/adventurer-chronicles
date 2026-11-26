// Ações do herói fora das missões: equipar, distribuir atributos, comprar e vender no Comerciante.
// Mesmo padrão das acoes.ts: recebem o estado + a hora do SERVIDOR e devolvem o estado novo.

import { config, item as itemCfg, type Atributo, type ItemCfg, type SlotTipo } from './config';
import { precoNpc } from './itens';
import { ErroJogo, sincronizar, type ResultadoAcao } from './acoes';
import { energiaAtual, gravar, hpAtual, mpAtual } from './regen';
import { statusDoHeroi, type CtxAcao, type EstadoHeroi, type ItemNaBolsa } from './heroi';

const A = config.ajustes;

/** Slots do herói em que um tipo de item pode entrar (anel e corpo têm 2). */
export function slotsDoTipo(tipo: SlotTipo): string[] {
  return A.slotsDoHeroi.filter((s) => s.replace(/[12]$/, '') === tipo);
}

/** Tipo de slot de um slot do herói ("anel2" → "anel"). */
export const tipoDoSlot = (slot: string) => slot.replace(/[12]$/, '') as SlotTipo;

export const ocupacaoDaBolsa = (h: EstadoHeroi) => h.itens.filter((i) => !i.slot).length;

/** Por que o herói não pode equipar este item (null = pode). */
export function travaDeEquipar(h: Pick<EstadoHeroi, 'classe' | 'nivel'>, i: ItemCfg): 'classe' | 'nivel' | null {
  if (i.classe !== 'todas' && i.classe !== h.classe) return 'classe';
  if (i.nivel > h.nivel) return 'nivel';
  return null;
}

// ---------- itens que se compram/vendem (materiais, consumíveis, ferramentas) ----------

type Mercadoria = { id: string; nome: string; vende: number; compra: number | null; limiteDiarioNoComerciante?: number };
const MERCADORIAS: Mercadoria[] = [...config.materiais, ...config.consumiveis, ...config.ferramentas] as Mercadoria[];
export const mercadoria = (id: string) => MERCADORIAS.find((m) => m.id === id);

/** O que o Comerciante vende. Itens com limite diário ficam de fora até existir o controle por dia. */
export const estoqueDoComerciante = () =>
  MERCADORIAS.filter((m) => m.compra !== null && !m.limiteDiarioNoComerciante);

// ---------- ações ----------

function achar(h: EstadoHeroi, uid: string): ItemNaBolsa {
  const it = h.itens.find((i) => i.uid === uid);
  if (!it) throw new ErroJogo('item_inexistente');
  return it;
}

/**
 * Equipa um item da bolsa. Se o slot estiver ocupado, o item de lá volta para a bolsa (troca).
 * `slot` opcional: para anel/corpo escolhe o primeiro livre (ou o 1º, trocando).
 * Trocar no meio de uma missão não muda o resultado dela (a missão usa a foto do início).
 */
export function equipar(estado: EstadoHeroi, uid: string, slot: string | undefined, ctx: CtxAcao): ResultadoAcao {
  const { estado: h, diario } = sincronizar(estado, ctx);
  const it = achar(h, uid);
  if (it.slot) throw new ErroJogo('ja_equipado');
  const cfg = itemCfg(it.item);
  const trava = travaDeEquipar(h, cfg);
  if (trava) throw new ErroJogo(trava === 'classe' ? 'outra_classe' : 'nivel');

  const possiveis = slotsDoTipo(cfg.slot);
  let alvo = slot;
  if (alvo !== undefined && !possiveis.includes(alvo)) throw new ErroJogo('slot_errado');
  if (alvo === undefined) alvo = possiveis.find((s) => !h.itens.some((i) => i.slot === s)) ?? possiveis[0];

  const s = statusDoHeroi(h);
  const hp = hpAtual(h.hp, s.hpMax, ctx.agora), mp = mpAtual(h.mp, s.mpMax, ctx.agora);
  for (const outro of h.itens) if (outro.slot === alvo) outro.slot = null;
  it.slot = alvo;
  limitarHpMp(h, hp, mp, ctx.agora);
  return { estado: h, diario };
}

/** Tira um item equipado e põe na bolsa (precisa de espaço). */
export function desequipar(estado: EstadoHeroi, slot: string, ctx: CtxAcao): ResultadoAcao {
  const { estado: h, diario } = sincronizar(estado, ctx);
  const it = h.itens.find((i) => i.slot === slot);
  if (!it) throw new ErroJogo('slot_vazio');
  if (ocupacaoDaBolsa(h) >= h.espacosBolsa) throw new ErroJogo('bolsa_cheia');
  const s = statusDoHeroi(h);
  const hp = hpAtual(h.hp, s.hpMax, ctx.agora), mp = mpAtual(h.mp, s.mpMax, ctx.agora);
  it.slot = null;
  limitarHpMp(h, hp, mp, ctx.agora);
  return { estado: h, diario };
}

/** Se o HP/MP máximo caiu (tirou amuleto, por ex.), o valor atual não passa do novo máximo. */
function limitarHpMp(h: EstadoHeroi, hp: number, mp: number, agora: number) {
  const s = statusDoHeroi(h);
  h.hp = gravar(Math.min(hp, s.hpMax), agora);
  h.mp = gravar(Math.min(mp, s.mpMax), agora);
}

/** Distribui pontos livres de atributo de uma vez (a tela mostra a prévia e manda o Confirmar). */
export function distribuirAtributos(estado: EstadoHeroi, pontos: Partial<Record<Atributo, number>>, ctx: CtxAcao): ResultadoAcao {
  const { estado: h, diario } = sincronizar(estado, ctx);
  const chaves = A.atributos.ordem as Atributo[];
  let total = 0;
  for (const [k, v] of Object.entries(pontos ?? {})) {
    if (!chaves.includes(k as Atributo) || !Number.isInteger(v) || (v as number) < 0) throw new ErroJogo('valor_invalido');
    total += v as number;
  }
  if (total === 0) throw new ErroJogo('valor_invalido');
  if (total > h.pontosAtributo) throw new ErroJogo('sem_pontos');

  const antes = statusDoHeroi(h);
  const hp = hpAtual(h.hp, antes.hpMax, ctx.agora), mp = mpAtual(h.mp, antes.mpMax, ctx.agora);
  for (const k of chaves) h.atributos[k] += pontos[k] ?? 0;
  h.pontosAtributo -= total;
  // HP/MP máximo que cresceu entra junto no atual (o ponto "enche" o que deu).
  const depois = statusDoHeroi(h);
  h.hp = gravar(Math.min(depois.hpMax, hp + Math.max(0, depois.hpMax - antes.hpMax)), ctx.agora);
  h.mp = gravar(Math.min(depois.mpMax, mp + Math.max(0, depois.mpMax - antes.mpMax)), ctx.agora);
  return { estado: h, diario };
}

/** Tranca/destranca um item (item trancado não pode ser vendido). */
export function trancar(estado: EstadoHeroi, uid: string, ctx: CtxAcao): ResultadoAcao {
  const { estado: h, diario } = sincronizar(estado, ctx);
  const it = achar(h, uid);
  it.trancado = !it.trancado;
  return { estado: h, diario };
}

/** Vende equipamentos da bolsa ao Comerciante (paga o piso). Equipados e trancados não vendem. */
export function venderItens(estado: EstadoHeroi, uids: string[], ctx: CtxAcao): ResultadoAcao {
  const { estado: h, diario } = sincronizar(estado, ctx);
  if (!Array.isArray(uids) || uids.length === 0) throw new ErroJogo('valor_invalido');
  const unicos = [...new Set(uids)];
  let ouro = 0;
  for (const uid of unicos) {
    const it = achar(h, uid);
    if (it.slot) throw new ErroJogo('ja_equipado');
    if (it.trancado) throw new ErroJogo('trancado');
    ouro += precoNpc(itemCfg(it.item));
  }
  h.itens = h.itens.filter((i) => !unicos.includes(i.uid));
  h.ouro += ouro;
  return { estado: h, diario };
}

/** Vende material, consumível ou ferramenta ao Comerciante. */
export function venderMaterial(estado: EstadoHeroi, id: string, qtd: number, ctx: CtxAcao): ResultadoAcao {
  const { estado: h, diario } = sincronizar(estado, ctx);
  const m = mercadoria(id);
  if (!m) throw new ErroJogo('item_inexistente');
  if (!Number.isInteger(qtd) || qtd <= 0) throw new ErroJogo('valor_invalido');
  const tem = h.materiais[id] ?? 0;
  if (qtd > tem) throw new ErroJogo('sem_qtd');
  // A ferramenta da missão em andamento não pode sair da bolsa.
  const rodando = h.fila.find((f) => f.status === 'andamento');
  const req = rodando ? config.missoes.find((x) => x.id === rodando.missao)?.requisito : null;
  if (req?.ferramenta === id && qtd >= tem) throw new ErroJogo('em_missao');
  if (tem - qtd > 0) h.materiais[id] = tem - qtd;
  else delete h.materiais[id];
  h.ouro += m.vende * qtd;
  return { estado: h, diario };
}

/** Compra do Comerciante (preço fixo). */
export function comprar(estado: EstadoHeroi, id: string, qtd: number, ctx: CtxAcao): ResultadoAcao {
  const { estado: h, diario } = sincronizar(estado, ctx);
  const m = estoqueDoComerciante().find((x) => x.id === id);
  if (!m) throw new ErroJogo('nao_vende');
  if (!Number.isInteger(qtd) || qtd <= 0 || qtd > A.comerciante.maxPorCompra) throw new ErroJogo('valor_invalido');
  const ehFerramenta = config.ferramentas.some((f) => f.id === id);
  if (ehFerramenta && (qtd > 1 || (h.materiais[id] ?? 0) > 0)) throw new ErroJogo('ja_tem');
  const preco = m.compra! * qtd;
  if (h.ouro < preco) throw new ErroJogo('sem_ouro');
  h.ouro -= preco;
  h.materiais[id] = (h.materiais[id] ?? 0) + qtd;
  return { estado: h, diario };
}

/** Usa um consumível pelo botão (Ração de Viagem: +energia; Poção de Mana: +MP). Poção de Vida usa usarPocao. */
export function usarItem(estado: EstadoHeroi, id: string, ctx: CtxAcao): ResultadoAcao {
  const { estado: h, diario } = sincronizar(estado, ctx);
  const c = config.consumiveis.find((x) => x.id === id);
  if (!c) throw new ErroJogo('item_inexistente');
  if ((h.materiais[id] ?? 0) <= 0) throw new ErroJogo('sem_qtd');
  const ef = c.efeito as { hp?: number; mp?: number; energia?: number };
  const s = statusDoHeroi(h);
  if (ef.energia) {
    const atual = energiaAtual(h.energia, ctx.agora);
    if (atual >= A.regeneracao.energiaMax) throw new ErroJogo('energia_cheia');
    h.energia = gravar(Math.min(A.regeneracao.energiaMax, atual + ef.energia), ctx.agora);
  } else if (ef.mp) {
    const atual = mpAtual(h.mp, s.mpMax, ctx.agora);
    if (atual >= s.mpMax) throw new ErroJogo('mp_cheio');
    h.mp = gravar(Math.min(s.mpMax, atual + ef.mp), ctx.agora);
  } else if (ef.hp) {
    if (h.fila.some((f) => f.status === 'andamento')) throw new ErroJogo('em_missao');
    const atual = hpAtual(h.hp, s.hpMax, ctx.agora);
    if (atual >= s.hpMax) throw new ErroJogo('hp_cheio');
    h.hp = gravar(Math.min(s.hpMax, atual + ef.hp), ctx.agora);
  }
  h.materiais[id] -= 1;
  if (h.materiais[id] <= 0) delete h.materiais[id];
  return { estado: h, diario };
}

/** Slot onde o item entraria ao clicar Equipar (anel/corpo: o primeiro livre). */
export function slotAlvo(h: EstadoHeroi, itemId: string): string {
  const possiveis = slotsDoTipo(itemCfg(itemId).slot);
  return possiveis.find((s) => !h.itens.some((i) => i.slot === s)) ?? possiveis[0];
}

/** Poder do herói se equipasse este item da bolsa (prévia para a tela). */
export function poderDoItemNoSlot(h: EstadoHeroi, uid: string): number {
  const it = h.itens.find((i) => i.uid === uid);
  if (!it) return statusDoHeroi(h).poder;
  const alvo = slotAlvo(h, it.item);
  const itens = h.itens.map((i) => (i.uid === uid ? { ...i, slot: alvo } : i.slot === alvo ? { ...i, slot: null } : i));
  return statusDoHeroi({ ...h, itens }).poder;
}
