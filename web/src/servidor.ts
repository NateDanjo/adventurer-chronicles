// A tela nunca grava nada no banco: ela só pede ações para a Edge Function "acao".
import type { EntradaDiario, EstadoHeroi, Pedido, leitura } from '@hero/engine';
import { supabase } from './supabase';

export interface RespostaServidor {
  agora: number;
  heroi: EstadoHeroi | null;
  leitura: ReturnType<typeof leitura> | null;
  diario: EntradaDiario[];
}

/** Mensagens curtas para cada erro (regra de texto: avisos com até 1 linha). */
export const MENSAGENS: Record<string, string> = {
  nivel: 'Nível baixo.',
  ferramenta: 'Falta ferramenta.',
  energia: 'Falta energia.',
  ja_feita: 'Já feita.',
  fila_cheia: 'Fila cheia.',
  sem_missao: 'Sem missão.',
  em_missao: 'Herói em missão.',
  fora_da_cidade: 'Só na cidade.',
  sem_ouro: 'Falta ouro.',
  nome_invalido: 'Só letras, 3 a 14.',
  nome_em_uso: 'Nome em uso.',
  ja_tem_heroi: 'Herói já criado.',
  sem_login: 'Entre de novo.',
  conflito: 'Tente de novo.',
};

export class ErroServidor extends Error {
  constructor(public codigo: string) {
    super(MENSAGENS[codigo] ?? 'Erro. Tente de novo.');
  }
}

export async function acao(pedido: Pedido): Promise<RespostaServidor> {
  if (!supabase) throw new ErroServidor('sem_login');
  const { data, error } = await supabase.functions.invoke('acao', { body: pedido });
  if (error) {
    let codigo = 'erro';
    try {
      const corpo = await (error as { context?: Response }).context?.json();
      codigo = corpo?.erro ?? codigo;
    } catch { /* resposta sem corpo */ }
    throw new ErroServidor(codigo);
  }
  return data as RespostaServidor;
}
