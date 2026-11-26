// Roteador das ações, usado pela Edge Function "acao".
// Fica na engine (puro e testado); a Edge Function só cuida de login, banco e HTTP.

import type { Classe } from './config';
import { config } from './config';
import { criarHeroi, nomeValido, CLASSES, type Avatar, type CtxAcao, type EntradaDiario, type EstadoHeroi } from './heroi';
import {
  ErroJogo, sincronizar, iniciarMissao, tirarDaFila, fugir, continuarFila, usarEstalagem, definirPausa,
} from './acoes';
import { migrarSave } from './save';

export type Pedido =
  | { acao: 'estado' }
  | { acao: 'coletar' }
  | { acao: 'criar_heroi'; nome: string; classe: Classe; avatar: Avatar }
  | { acao: 'iniciar_missao'; missao: string }
  | { acao: 'tirar_da_fila'; uid: string }
  | { acao: 'fugir' }
  | { acao: 'continuar' }
  | { acao: 'usar_estalagem' }
  | { acao: 'definir_pausa'; valor: number | null };

export interface RespostaAcao {
  /** null = o jogador ainda não criou herói. */
  estado: EstadoHeroi | null;
  diario: EntradaDiario[];
  /** true quando o herói acabou de ser criado (gravar com rev null). */
  novo: boolean;
  /** false quando nada mudou (não precisa gravar). */
  mudou: boolean;
}

export function processarAcao(carregado: EstadoHeroi | null, pedido: Pedido, userId: string, ctx: CtxAcao): RespostaAcao {
  if (pedido.acao === 'criar_heroi') {
    if (carregado) throw new ErroJogo('ja_tem_heroi');
    const nome = String(pedido.nome ?? '').trim();
    if (!nomeValido(nome)) throw new ErroJogo('nome_invalido');
    if (!CLASSES.includes(pedido.classe)) throw new ErroJogo('classe_invalida');
    const avatar: Avatar = pedido.avatar === 'feminino' ? 'feminino' : 'masculino';
    const estado = criarHeroi({ id: ctx.gerarId(), userId, nome, avatar, classe: pedido.classe }, ctx);
    return { estado, diario: [], novo: true, mudou: true };
  }

  if (!carregado) {
    if (pedido.acao === 'estado') return { estado: null, diario: [], novo: false, mudou: false };
    throw new ErroJogo('sem_heroi');
  }

  const h = migrarSave(carregado as unknown as { save_version: number }) as unknown as EstadoHeroi;
  let r;
  switch (pedido.acao) {
    case 'estado':
    case 'coletar': r = sincronizar(h, ctx); break;
    case 'iniciar_missao': r = iniciarMissao(h, String(pedido.missao), ctx); break;
    case 'tirar_da_fila': r = tirarDaFila(h, String(pedido.uid), ctx); break;
    case 'fugir': r = fugir(h, ctx); break;
    case 'continuar': r = continuarFila(h, ctx); break;
    case 'usar_estalagem': r = usarEstalagem(h, ctx); break;
    case 'definir_pausa': r = definirPausa(h, pedido.valor, ctx); break;
    default: throw new ErroJogo('acao_invalida');
  }
  const mudou = JSON.stringify(r.estado) !== JSON.stringify(carregado);
  return { estado: r.estado, diario: r.diario, novo: false, mudou };
}

/** Extras que a função salvar_heroi do banco precisa (vindos da config). */
export const extrasParaSalvar = () => ({
  _diarioHoras: config.ajustes.missoes.diarioHoras,
  _diarioMax: config.ajustes.missoes.diarioMaxMissoes,
});
