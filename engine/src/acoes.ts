// Ações do jogo. Cada ação recebe o estado salvo + a hora do SERVIDOR e devolve o estado novo.
// Antes de toda ação, sincronizar() resolve as missões que já terminaram e anda a fila.

import { config, missao as missaoCfg, receita as receitaCfg, type MissaoCfg } from './config';
import { ehEquipamento, ganharXpOficio, comecarCraft } from './oficina';
import { calcularMissao, duracaoMs, travaDaMissao, type MotivoTrava } from './missao';
import { ganharXp } from './nivel';
import { energiaAtual, gravar, hpAtual, mpAtual } from './regen';
import { statusDoHeroi, type CtxAcao, type EntradaDiario, type EstadoHeroi, type MissaoNaFila, type Snapshot } from './heroi';

const A = config.ajustes;

export type CodigoErro =
  | MotivoTrava
  | 'missao_inexistente'
  | 'fila_cheia'
  | 'sem_missao'
  | 'fora_da_fila'
  | 'em_missao'
  | 'fora_da_cidade'
  | 'sem_ouro'
  | 'nao_pausada'
  | 'valor_invalido'
  | 'sem_heroi'
  | 'ja_tem_heroi'
  | 'nome_invalido'
  | 'nome_em_uso'
  | 'classe_invalida'
  | 'acao_invalida'
  | 'sem_pocao'
  | 'hp_cheio'
  | 'item_inexistente'
  | 'ja_equipado'
  | 'outra_classe'
  | 'slot_errado'
  | 'slot_vazio'
  | 'bolsa_cheia'
  | 'sem_pontos'
  | 'trancado'
  | 'sem_qtd'
  | 'nao_vende'
  | 'ja_tem'
  | 'energia_cheia'
  | 'mp_cheio'
  | 'receita_inexistente'
  | 'nivel_oficio'
  | 'sem_receita'
  | 'sem_material'
  | 'fila_oficina_cheia'
  | 'fora_da_oficina';

export class ErroJogo extends Error {
  constructor(public codigo: CodigoErro) {
    super(codigo);
  }
}

export interface ResultadoAcao {
  estado: EstadoHeroi;
  /** Entradas novas do diário (missões resolvidas nesta chamada). */
  diario: EntradaDiario[];
}

// ---------- ajudas ----------

const POCAO = 'pocao-de-vida';

export function espacosDaFila(nivel: number): number {
  let n = 0;
  for (const e of A.missoes.espacosDaFila) if (nivel >= e.nivel) n = e.espacos;
  return n;
}

const ferramentas = (h: EstadoHeroi) => config.ferramentas.filter((f) => (h.materiais[f.id] ?? 0) > 0).map((f) => f.id);
const emAndamento = (h: EstadoHeroi) => h.fila.find((f) => f.status === 'andamento');
const naFila = (h: EstadoHeroi) => h.fila.filter((f) => f.status === 'fila').sort((a, b) => a.posicao - b.posicao);
export const ocupacaoBolsa = (h: EstadoHeroi) => h.itens.filter((i) => !i.slot).length;

function tirarSnapshot(h: EstadoHeroi, em: number): Snapshot {
  const s = statusDoHeroi(h);
  return { poder: s.poder, hpMax: s.hpMax, hp: hpAtual(h.hp, s.hpMax, em), bonusXp: s.bonusXp, bonusOuro: s.bonusOuro, hpPerdido: s.hpPerdido };
}

function comecar(h: EstadoHeroi, run: MissaoNaFila, em: number) {
  const m = missaoCfg(run.missao);
  run.status = 'andamento';
  run.iniciadaEm = em;
  run.terminaEm = em + duracaoMs(m);
  run.snapshot = tirarSnapshot(h, em);
}

/** Se a pausa por HP baixo estiver ligada e o HP estiver abaixo, pausa a fila. Senão, começa a próxima. */
function andarFila(h: EstadoHeroi, em: number) {
  const prox = naFila(h)[0];
  if (!prox || emAndamento(h)) return;
  if (h.pausarHpAbaixo !== null) {
    const hpMax = statusDoHeroi(h).hpMax;
    if (hpAtual(h.hp, hpMax, em) < h.pausarHpAbaixo * hpMax) {
      h.filaPausada = true;
      return;
    }
  }
  h.filaPausada = false;
  comecar(h, prox, em);
}

export function addMaterial(h: EstadoHeroi, id: string, qtd: number) {
  const n = (h.materiais[id] ?? 0) + qtd;
  if (n > 0) h.materiais[id] = n;
  else delete h.materiais[id];
}

function resolver(h: EstadoHeroi, run: MissaoNaFila, ctx: CtxAcao): EntradaDiario {
  const m = missaoCfg(run.missao);
  const snap = run.snapshot!;
  const res = calcularMissao(m, { ...snap, pocoes: h.materiais[POCAO] ?? 0 }, run.semente);

  h.hp = gravar(res.hpFinal, run.terminaEm!);
  addMaterial(h, POCAO, -res.pocoesUsadas);

  const nivelAntes = h.nivel;
  const xp = ganharXp(h.nivel, h.xp, res.xp);
  h.nivel = xp.nivel;
  h.xp = xp.xp;
  h.pontosAtributo += xp.pontosAtributo;
  h.pontosHabilidade[h.classe] = (h.pontosHabilidade[h.classe] ?? 0) + xp.pontosHabilidade;
  h.ouro += res.ouro;

  // Espólio: equipamento ocupa a bolsa; material vira moeda. Bolsa cheia: o que não cabe fica para trás (proposta).
  const perdidoBolsaCheia: { item: string; qtd: number }[] = [];
  for (const e of res.espolio) {
    if (config.itens.some((i) => i.id === e.item)) {
      let sobrou = 0;
      for (let u = 0; u < e.qtd; u++) {
        if (ocupacaoBolsa(h) < h.espacosBolsa) {
          h.itens.push({ uid: ctx.gerarId(), item: e.item, nivel: 1, refino: 0, trancado: false, slot: null, obtidoEm: run.terminaEm! });
        } else sobrou++;
      }
      if (sobrou) perdidoBolsaCheia.push({ item: e.item, qtd: sobrou });
    } else addMaterial(h, e.item, e.qtd);
  }

  // Bolsa do iniciante: entregue ao terminar a missão do tutorial (proposta, primeiros-passos.md).
  let bolsaDoIniciante = false;
  if (m.tutorial && !h.missoesFeitas.includes(m.id)) {
    const b = A.inicio.bolsaDoIniciante;
    h.ouro += b.ouro;
    for (const [id, qtd] of Object.entries(b.itens)) addMaterial(h, id, qtd);
    bolsaDoIniciante = true;
  }
  if (m.soUmaVez && !h.missoesFeitas.includes(m.id)) h.missoesFeitas.push(m.id);
  h.fila = h.fila.filter((f) => f.uid !== run.uid);

  return {
    uid: ctx.gerarId(),
    missao: m.id,
    status: res.status,
    iniciadaEm: run.iniciadaEm!,
    terminadaEm: run.terminaEm!,
    resultado: { ...res, nivelAntes, nivelDepois: h.nivel, perdidoBolsaCheia, bolsaDoIniciante },
  };
}

// ---------- ações ----------

/** Entrega o craft da vez da oficina e começa o próximo. Equipamento vai para a bolsa mesmo cheia (proposta: craft nunca se perde). */
function resolverCraft(h: EstadoHeroi, ctx: CtxAcao) {
  const c = h.oficina.shift()!;
  const r = receitaCfg(c.receita);
  if (c.quem === 'voce') h.oficios[r.oficio] = (({ nivel, xp }) => ({ nivel, xp }))(ganharXpOficio(h.oficios[r.oficio], r.xp * c.qtd));
  const total = r.qtd * c.qtd;
  if (ehEquipamento(r.resultado)) {
    for (let u = 0; u < total; u++) h.itens.push({ uid: ctx.gerarId(), item: r.resultado, nivel: 1, refino: 0, trancado: false, slot: null, obtidoEm: c.terminaEm! });
  } else addMaterial(h, r.resultado, total);
  const prox = h.oficina[0];
  if (prox) comecarCraft(prox, c.terminaEm!);
}

/** Resolve tudo o que já terminou até `ctx.agora`, em ordem de tempo, e anda as filas (é o "coletar"). */
export function sincronizar(estado: EstadoHeroi, ctx: CtxAcao): ResultadoAcao {
  const h = structuredClone(estado);
  const diario: EntradaDiario[] = [];
  for (let guarda = 0; guarda < 2000; guarda++) {
    const run = emAndamento(h);
    const fimMissao = run && run.terminaEm! <= ctx.agora ? run.terminaEm! : Infinity;
    const craft = h.oficina[0];
    const fimCraft = craft && craft.terminaEm! <= ctx.agora ? craft.terminaEm! : Infinity;
    if (fimMissao === Infinity && fimCraft === Infinity) break;
    if (fimCraft < fimMissao) resolverCraft(h, ctx);
    else {
      diario.push(resolver(h, run!, ctx));
      andarFila(h, run!.terminaEm!);
    }
  }
  return { estado: h, diario };
}

export function iniciarMissao(estado: EstadoHeroi, missaoId: string, ctx: CtxAcao): ResultadoAcao {
  const { estado: h, diario } = sincronizar(estado, ctx);
  let m: MissaoCfg;
  try {
    m = missaoCfg(missaoId);
  } catch {
    throw new ErroJogo('missao_inexistente');
  }
  const energia = energiaAtual(h.energia, ctx.agora);
  const jaNaFila = m.soUmaVez && h.fila.some((f) => f.missao === m.id);
  const trava = jaNaFila ? 'ja_feita' : travaDaMissao(m, { nivel: h.nivel, energia, ferramentas: ferramentas(h), missoesFeitas: h.missoesFeitas });
  if (trava) throw new ErroJogo(trava);

  const livre = !emAndamento(h) && naFila(h).length === 0 && !h.filaPausada;
  if (!livre && naFila(h).length >= espacosDaFila(h.nivel)) throw new ErroJogo('fila_cheia');

  h.energia = gravar(energia - m.energia, ctx.agora);
  const run: MissaoNaFila = {
    uid: ctx.gerarId(),
    missao: m.id,
    posicao: Math.max(0, ...h.fila.map((f) => f.posicao)) + 1,
    status: 'fila',
    iniciadaEm: null,
    terminaEm: null,
    semente: ctx.novaSemente(),
    energiaGasta: m.energia,
    snapshot: null,
  };
  h.fila.push(run);
  if (livre) comecar(h, run, ctx.agora);
  return { estado: h, diario };
}

/** Tira uma missão que ainda espera na fila. A energia volta. */
export function tirarDaFila(estado: EstadoHeroi, runUid: string, ctx: CtxAcao): ResultadoAcao {
  const { estado: h, diario } = sincronizar(estado, ctx);
  const run = h.fila.find((f) => f.uid === runUid && f.status === 'fila');
  if (!run) throw new ErroJogo('fora_da_fila');
  h.energia = gravar(energiaAtual(h.energia, ctx.agora) + run.energiaGasta, ctx.agora);
  h.fila = h.fila.filter((f) => f.uid !== runUid);
  if (naFila(h).length === 0) h.filaPausada = false;
  return { estado: h, diario };
}

/**
 * Fugir da missão em andamento: perde o espólio e a energia.
 * Proposta: o HP perdido é proporcional ao tempo que passou; a regeneração do período conta.
 */
export function fugir(estado: EstadoHeroi, ctx: CtxAcao): ResultadoAcao {
  const { estado: h, diario } = sincronizar(estado, ctx);
  const run = emAndamento(h);
  if (!run) throw new ErroJogo('sem_missao');
  const m = missaoCfg(run.missao);
  const snap = run.snapshot!;
  const fracao = Math.min(1, Math.max(0, (ctx.agora - run.iniciadaEm!) / duracaoMs(m)));
  const total = calcularMissao(m, { ...snap, pocoes: 0 }, run.semente);
  const horas = (ctx.agora - run.iniciadaEm!) / 3_600_000;
  const hp = Math.max(0, Math.min(snap.hpMax, snap.hp - total.danoRecebido * fracao + A.regeneracao.hpPorHora * horas));
  h.hp = gravar(hp, ctx.agora);
  h.fila = h.fila.filter((f) => f.uid !== run.uid);
  diario.push({ uid: ctx.gerarId(), missao: m.id, status: 'fugiu', iniciadaEm: run.iniciadaEm!, terminadaEm: ctx.agora, resultado: null });
  andarFila(h, ctx.agora);
  return { estado: h, diario };
}

/** Continua a fila pausada por HP baixo. */
export function continuarFila(estado: EstadoHeroi, ctx: CtxAcao): ResultadoAcao {
  const { estado: h, diario } = sincronizar(estado, ctx);
  if (!h.filaPausada) throw new ErroJogo('nao_pausada');
  h.filaPausada = false;
  const prox = naFila(h)[0];
  if (prox && !emAndamento(h)) comecar(h, prox, ctx.agora);
  return { estado: h, diario };
}

/** Estalagem: cura HP e MP. Só na cidade e sem missão em andamento (proposta). */
export function usarEstalagem(estado: EstadoHeroi, ctx: CtxAcao): ResultadoAcao {
  const { estado: h, diario } = sincronizar(estado, ctx);
  if (emAndamento(h)) throw new ErroJogo('em_missao');
  const area = config.areas.find((a) => a.id === h.area);
  if (A.cura.estalagemSoNaCidade && !(area && 'zonaSegura' in area && area.zonaSegura)) throw new ErroJogo('fora_da_cidade');
  if (h.ouro < A.cura.estalagemPreco) throw new ErroJogo('sem_ouro');
  const s = statusDoHeroi(h);
  h.ouro -= A.cura.estalagemPreco;
  h.hp = gravar(s.hpMax, ctx.agora);
  h.mp = gravar(s.mpMax, ctx.agora);
  return { estado: h, diario };
}

/** Bebe uma Poção de Vida pelo botão. Na missão o herói bebe sozinho; aqui só fora dela. */
export function usarPocao(estado: EstadoHeroi, ctx: CtxAcao): ResultadoAcao {
  const { estado: h, diario } = sincronizar(estado, ctx);
  if (emAndamento(h)) throw new ErroJogo('em_missao');
  if ((h.materiais[POCAO] ?? 0) <= 0) throw new ErroJogo('sem_pocao');
  const hpMax = statusDoHeroi(h).hpMax;
  const atual = hpAtual(h.hp, hpMax, ctx.agora);
  if (atual >= hpMax) throw new ErroJogo('hp_cheio');
  h.hp = gravar(Math.min(hpMax, atual + A.cura.pocaoVidaCura), ctx.agora);
  addMaterial(h, POCAO, -1);
  return { estado: h, diario };
}

/** Liga/desliga a pausa por HP baixo (fração de 0 a 1, ou null). */
export function definirPausa(estado: EstadoHeroi, valor: number | null, ctx: CtxAcao): ResultadoAcao {
  if (valor !== null && !(valor >= 0 && valor <= 1)) throw new ErroJogo('valor_invalido');
  const { estado: h, diario } = sincronizar(estado, ctx);
  h.pausarHpAbaixo = valor;
  return { estado: h, diario };
}

/** Valores atuais (com regeneração) para mostrar na tela. */
export function leitura(h: EstadoHeroi, agora: number) {
  const s = statusDoHeroi(h);
  return {
    status: s,
    hp: hpAtual(h.hp, s.hpMax, agora),
    mp: mpAtual(h.mp, s.mpMax, agora),
    energia: energiaAtual(h.energia, agora),
    espacosDaFila: espacosDaFila(h.nivel),
  };
}
