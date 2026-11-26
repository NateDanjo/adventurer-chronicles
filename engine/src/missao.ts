// Resultado da missão. A missão guarda só início, fim e semente;
// o resultado sai daqui, sempre igual para a mesma semente.

import { config, missao as missaoCfg, type MissaoCfg } from './config';
import { criarRng } from './rng';

const M = config.ajustes.missoes;
const R = config.ajustes.regeneracao;
const C = config.ajustes.cura;

/** O herói no momento em que a missão começou. */
export interface HeroiNaMissao {
  poder: number;
  hpMax: number;
  /** HP no início da missão. */
  hp: number;
  /** Poções de vida na bolsa. */
  pocoes: number;
  bonusXp?: number;
  bonusOuro?: number;
  /** Modificador do HP perdido (sets): −0,1 = −10%. */
  hpPerdido?: number;
  /** Regeneração extra de HP por hora (equipamentos). */
  regenExtra?: number;
}

export interface Espolio {
  item: string;
  qtd: number;
}

export interface ResultadoMissao {
  missao: string;
  status: 'concluida' | 'hp_zerou';
  xp: number;
  ouro: number;
  espolio: Espolio[];
  /** O que ficou para trás porque o HP zerou. */
  perdido: Espolio[];
  abates: { monstro: string; qtd: number }[];
  hpInicial: number;
  hpFinal: number;
  danoRecebido: number;
  regenerado: number;
  curadoPorPocao: number;
  pocoesUsadas: number;
  /** Fator de dano usado (Poder recomendado ÷ Poder do herói, entre 0,5 e 2). */
  fator: number;
}

export function fatorDeDano(poderRec: number, poder: number): number {
  if (poderRec <= 0) return M.fatorDanoMin;
  const f = poderRec / Math.max(1, poder);
  return Math.min(M.fatorDanoMax, Math.max(M.fatorDanoMin, f));
}

/**
 * Calcula a missão inteira.
 * HP: o dano total é sorteado na faixa × fator e espalhado minuto a minuto, junto com a regeneração.
 * Poção: bebida sozinha quando o próximo golpe deixaria o HP abaixo do limite.
 * HP zerou: o herói não morre; volta ferido com 50% do espólio (ouro e cada item sorteado).
 * Proposta: XP vem inteiro mesmo se o HP zerar; a regeneração continua até a missão acabar.
 */
export function calcularMissao(m: MissaoCfg | string, h: HeroiNaMissao, semente: number): ResultadoMissao {
  const ms = typeof m === 'string' ? missaoCfg(m) : m;
  const rHp = criarRng(semente, 'hp');
  const rOuro = criarRng(semente, 'ouro');
  const rDrop = criarRng(semente, 'drops');
  const rAbate = criarRng(semente, 'abates');
  const rEspolio = criarRng(semente, 'espolio');

  // ---- HP ----
  const fator = fatorDeDano(ms.poderRec, h.poder);
  const danoTotal = Math.max(0, rHp.inteiro(ms.hp[0], ms.hp[1]) * fator * (1 + (h.hpPerdido ?? 0)));
  const passos = Math.max(1, Math.round(ms.duracaoMin));
  const danoPorPasso = danoTotal / passos;
  const regenPorPasso = (R.hpPorHora + (h.regenExtra ?? 0)) * (ms.duracaoMin / 60) / passos;
  const limite = M.pocaoAutomaticaAbaixoDe * h.hpMax;

  let hp = Math.min(h.hp, h.hpMax);
  let pocoes = h.pocoes;
  let pocoesUsadas = 0, curadoPorPocao = 0, danoRecebido = 0, regenerado = 0;
  let zerou = false;

  for (let i = 0; i < passos; i++) {
    if (!zerou && danoPorPasso > 0) {
      if (hp - danoPorPasso < limite && pocoes > 0) {
        const cura = Math.min(C.pocaoVidaCura, h.hpMax - hp);
        hp += cura;
        curadoPorPocao += cura;
        pocoes--;
        pocoesUsadas++;
      }
      const golpe = Math.min(hp, danoPorPasso);
      hp -= golpe;
      danoRecebido += golpe;
      if (hp <= 0) {
        hp = 0;
        zerou = true;
      }
    }
    const reg = Math.min(regenPorPasso, h.hpMax - hp);
    hp += reg;
    regenerado += reg;
  }

  // ---- recompensas ----
  const xp = Math.round(ms.xp * (1 + (h.bonusXp ?? 0)));
  let ouro = Math.round(rOuro.inteiro(ms.ouro[0], ms.ouro[1]) * (1 + (h.bonusOuro ?? 0)));

  let espolio: Espolio[] = [];
  for (const d of config.drops[ms.id] ?? []) {
    if (rDrop() < d.chance) espolio.push({ item: d.item, qtd: rDrop.inteiro(d.qtd[0], d.qtd[1]) });
  }

  const abates = (ms.monstros ?? []).map((id) => {
    const mo = config.monstros.find((x) => x.id === id);
    return { monstro: id, qtd: mo ? rAbate.inteiro(mo.abates[0], mo.abates[1]) : 0 };
  });

  // ---- HP zerou: 50% do espólio ----
  const perdido: Espolio[] = [];
  if (zerou) {
    ouro = Math.floor(ouro * M.espolioSeHpZerar);
    const ficou: Espolio[] = [];
    for (const e of espolio) {
      let fica = 0;
      for (let u = 0; u < e.qtd; u++) if (rEspolio() < M.espolioSeHpZerar) fica++;
      if (fica > 0) ficou.push({ item: e.item, qtd: fica });
      if (fica < e.qtd) perdido.push({ item: e.item, qtd: e.qtd - fica });
    }
    espolio = ficou;
  }

  return {
    missao: ms.id,
    status: zerou ? 'hp_zerou' : 'concluida',
    xp,
    ouro,
    espolio,
    perdido,
    abates,
    hpInicial: h.hp,
    hpFinal: hp,
    danoRecebido,
    regenerado,
    curadoPorPocao,
    pocoesUsadas,
    fator,
  };
}

/** Faixa prevista de HP perdido (para a "Previsão para você"). */
export function previsaoHp(m: MissaoCfg, h: Pick<HeroiNaMissao, 'poder' | 'hpPerdido'>): [number, number] {
  const f = fatorDeDano(m.poderRec, h.poder) * (1 + (h.hpPerdido ?? 0));
  return [Math.round(m.hp[0] * f), Math.round(m.hp[1] * f)];
}

/** Risco da "Previsão para você": 0 nenhum · 1 baixo · 2 alto · 3 pode cair · 4 cai. */
export type Risco = 0 | 1 | 2 | 3 | 4;

/**
 * Previsão para a tela (mesma conta do mockup Missões v2): faixa de HP perdido já descontando
 * a regeneração da missão, e com quanto HP o herói volta.
 * "Alto" = perda máxima de metade do HP máx. ou mais (regra de tela, não de balanceamento).
 */
export function previsaoMissao(m: MissaoCfg, h: { poder: number; hpPerdido?: number; hp: number; hpMax: number }) {
  const [a, b] = previsaoHp(m, h);
  const reg = R.hpPorHora * (m.duracaoMin / 60);
  const hp = Math.floor(h.hp);
  const lo = Math.max(0, Math.round(a - reg));
  const hi = Math.max(0, Math.round(b - reg));
  let risco: Risco = 0;
  if (lo >= hp && hi > 0) risco = 4;
  else if (hi >= hp) risco = 3;
  else if (hi >= h.hpMax * 0.5) risco = 2;
  else if (hi > 0) risco = 1;
  return {
    perda: [Math.min(lo, hp), Math.min(hi, hp)] as [number, number],
    voltaCom: [Math.max(0, hp - hi), Math.min(h.hpMax, hp - lo)] as [number, number],
    risco,
  };
}

export interface HeroiParaRequisito {
  nivel: number;
  energia: number;
  ferramentas: string[];
  missoesFeitas?: string[];
}

export type MotivoTrava = 'nivel' | 'ferramenta' | 'energia' | 'ja_feita';

/** Requisitos são trava dura. Devolve o primeiro motivo que impede, ou null. */
export function travaDaMissao(m: MissaoCfg, h: HeroiParaRequisito): MotivoTrava | null {
  if (m.soUmaVez && h.missoesFeitas?.includes(m.id)) return 'ja_feita';
  if (m.requisito?.nivel && h.nivel < m.requisito.nivel) return 'nivel';
  if (m.requisito?.ferramenta && !h.ferramentas.includes(m.requisito.ferramenta)) return 'ferramenta';
  if (h.energia < m.energia) return 'energia';
  return null;
}

/** Duração em ms (timers usam tempo real). */
export const duracaoMs = (m: MissaoCfg) => m.duracaoMin * 60_000;
