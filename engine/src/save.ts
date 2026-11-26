// Todo save tem save_version. Quando o formato mudar, suba a versão
// e adicione um passo em MIGRACOES que converte da versão anterior.

import { oficiosIniciais } from './oficina';

export const SAVE_VERSION = 2;

type Save = { save_version: number; [campo: string]: unknown };

/** MIGRACOES[n] converte um save da versão n para n + 1. */
const MIGRACOES: Record<number, (s: Save) => Save> = {
  // v2: Oficina (níveis dos ofícios, receitas e fila de craft).
  1: (s) => ({ ...s, oficios: oficiosIniciais(), receitas: [], oficina: [], save_version: 2 }),
};

export function migrarSave(save: Save): Save {
  let s = { ...save };
  if (!s.save_version) s.save_version = 1;
  while (s.save_version < SAVE_VERSION) {
    const passo = MIGRACOES[s.save_version];
    if (!passo) throw new Error(`Sem migração do save v${s.save_version}`);
    s = passo(s);
  }
  if (s.save_version > SAVE_VERSION) throw new Error(`Save v${s.save_version} é mais novo que o jogo (v${SAVE_VERSION})`);
  return s;
}
