import { config, type Ajustes } from './config';

type RegraNivel = Ajustes['nivel'];

/** XP para ir do nível `nivel` ao próximo: round(base × nível^expoente ÷ 5) × 5. */
export function xpParaOProximo(nivel: number, regra: RegraNivel = config.ajustes.nivel): number {
  const bruto = regra.xpBase * Math.pow(nivel, regra.xpExpoente);
  return Math.round(bruto / regra.xpArredondarPara) * regra.xpArredondarPara;
}

/** XP acumulado ao chegar no nível `nivel` (Nv. 1 = 0). */
export function xpTotalAoChegar(nivel: number, regra: RegraNivel = config.ajustes.nivel): number {
  let total = 0;
  for (let n = 1; n < nivel; n++) total += xpParaOProximo(n, regra);
  return total;
}

/** Pontos de habilidade que o nível dá (o 1º só no Nv. 2). */
export function pontosHabilidadeDoNivel(nivel: number, regra: RegraNivel = config.ajustes.nivel): number {
  return nivel >= regra.primeiroPontoHabilidadeNoNivel ? regra.pontosHabilidadePorNivel : 0;
}

/** Total de pontos de habilidade de uma classe no nível `nivel`. */
export function pontosHabilidadeAte(nivel: number, regra: RegraNivel = config.ajustes.nivel): number {
  let total = 0;
  for (let n = 2; n <= nivel; n++) total += pontosHabilidadeDoNivel(n, regra);
  return total;
}

export interface ResultadoXp {
  nivel: number;
  /** XP dentro do nível atual (zera ao subir). */
  xp: number;
  niveisGanhos: number;
  pontosAtributo: number;
  pontosHabilidade: number;
  /** XP que passou do nível máximo e foi descartado. */
  xpDescartado: number;
}

/**
 * Soma XP e sobe de nível quantas vezes precisar.
 * Proposta: no nível máximo o XP fica em 0 e o excedente é descartado.
 */
export function ganharXp(nivel: number, xp: number, ganho: number, regra: RegraNivel = config.ajustes.nivel): ResultadoXp {
  let n = nivel;
  let x = xp + ganho;
  let pontosHabilidade = 0;
  while (n < regra.maximo && x >= xpParaOProximo(n, regra)) {
    x -= xpParaOProximo(n, regra);
    n++;
    pontosHabilidade += pontosHabilidadeDoNivel(n, regra);
  }
  let xpDescartado = 0;
  if (n >= regra.maximo) {
    xpDescartado = x;
    x = 0;
  }
  const niveisGanhos = n - nivel;
  return {
    nivel: n,
    xp: x,
    niveisGanhos,
    pontosAtributo: niveisGanhos * regra.pontosAtributoPorNivel,
    pontosHabilidade,
    xpDescartado,
  };
}
