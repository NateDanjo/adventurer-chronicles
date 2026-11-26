// A tela nunca grava nada no banco: ela só pede ações para a Edge Function "acao".
import type { EntradaDiario, EstadoHeroi, Pedido, leitura } from '@hero/engine';
import { supabase } from './supabase';
import { acaoLocal, lerDiarioLocal, modoLocal } from './local';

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
  sem_pocao: 'Sem poção.',
  hp_cheio: 'HP cheio.',
  nao_pausada: 'Fila não está pausada.',
  missao_inexistente: 'Missão não existe.',
  nome_invalido: 'Só letras, 3 a 14.',
  nome_em_uso: 'Nome em uso.',
  ja_tem_heroi: 'Herói já criado.',
  sem_login: 'Entre de novo.',
  conflito: 'Tente de novo.',
  item_inexistente: 'Item não existe.',
  ja_equipado: 'Já equipado.',
  outra_classe: 'Outra classe.',
  slot_errado: 'Espaço errado.',
  slot_vazio: 'Espaço vazio.',
  bolsa_cheia: 'Bolsa cheia.',
  sem_pontos: 'Sem pontos.',
  trancado: 'Item trancado.',
  sem_qtd: 'Quantidade insuficiente.',
  nao_vende: 'Não está à venda.',
  ja_tem: 'Você já tem.',
  energia_cheia: 'Energia cheia.',
  mp_cheio: 'MP cheio.',
  valor_invalido: 'Valor inválido.',
  receita_inexistente: 'Receita não existe.',
  nivel_oficio: 'Nível do ofício baixo.',
  sem_receita: 'Sem receita.',
  sem_material: 'Falta material.',
  fila_oficina_cheia: 'Fila cheia.',
  fora_da_oficina: 'Já terminou.',
};

export class ErroServidor extends Error {
  constructor(public codigo: string) {
    super(MENSAGENS[codigo] ?? 'Erro. Tente de novo.');
  }
}

export async function acao(pedido: Pedido): Promise<RespostaServidor> {
  if (modoLocal) {
    try { return await acaoLocal(pedido); } catch (e) { throw new ErroServidor((e as { codigo?: string }).codigo ?? 'erro'); }
  }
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

/** Diário (só leitura). */
export async function lerDiario(heroiId: string, limite: number): Promise<EntradaDiario[]> {
  if (modoLocal) return lerDiarioLocal().slice(0, limite);
  if (!supabase) return [];
  type Linha = { id: string; missao: string; status: EntradaDiario['status']; started_at: string; ended_at: string; resultado: EntradaDiario['resultado'] };
  const { data } = await supabase.from('journal').select('id,missao,status,started_at,ended_at,resultado')
    .eq('hero_id', heroiId).order('ended_at', { ascending: false }).limit(limite);
  return ((data ?? []) as Linha[]).map((x) => ({
    uid: x.id, missao: x.missao, status: x.status, resultado: x.resultado,
    iniciadaEm: Date.parse(x.started_at), terminadaEm: Date.parse(x.ended_at),
  }));
}
