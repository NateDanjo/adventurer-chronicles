// Valores que mudam com o tempo (HP, MP, energia) ficam salvos como
// "valor + quando foi atualizado". A regeneração é aplicada na leitura.

import { config } from './config';

export interface ValorNoTempo {
  valor: number;
  /** Hora da última gravação (ms desde 1970, hora do servidor). */
  em: number;
}

const HORA = 3_600_000;

/** Valor atual, somando a regeneração desde `em` até `agora`, sem passar do máximo. */
export function valorAtual(v: ValorNoTempo, porHora: number, maximo: number, agora: number): number {
  if (v.valor >= maximo) return v.valor;
  const horas = Math.max(0, agora - v.em) / HORA;
  return Math.min(maximo, v.valor + porHora * horas);
}

/** Grava um valor novo a partir do atual (ex.: gastar energia). */
export function gravar(valor: number, agora: number): ValorNoTempo {
  return { valor, em: agora };
}

const R = config.ajustes.regeneracao;

export const hpAtual = (v: ValorNoTempo, hpMax: number, agora: number, bonusPorHora = 0) =>
  valorAtual(v, R.hpPorHora + bonusPorHora, hpMax, agora);

export const mpAtual = (v: ValorNoTempo, mpMax: number, agora: number) => valorAtual(v, R.mpPorHora, mpMax, agora);

export const energiaAtual = (v: ValorNoTempo, agora: number) => valorAtual(v, R.energiaPorHora, R.energiaMax, agora);
