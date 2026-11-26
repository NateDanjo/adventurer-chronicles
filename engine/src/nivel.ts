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
