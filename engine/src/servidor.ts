// Roteador das ações, usado pela Edge Function "acao".
// Fica na engine (puro e testado); a Edge Function só cuida de login, banco e HTTP.

import type { Atributo, Classe } from './config';
import { config } from './config';
import { criarHeroi, nomeValido, CLASSES, type Avatar, type CtxAcao, type EntradaDiario, type EstadoHeroi } from './heroi';
import {
  ErroJogo, sincronizar, iniciarMissao, tirarDaFila, fugir, continuarFila, usarEstalagem, usarPocao, definirPausa,
} from './acoes';
import { equipar, desequipar, distribuirAtributos, trancar, venderItens, venderMaterial, comprar, usarItem } from './inventario';
import { migrarSave } from './save';
import { criarItem, cancelarCraft } from './acoesOficina';
import type { QuemFaz } from './oficina';

export type Pedido =
  | { acao: 'estado' }
  | { acao: 'coletar' }
  | { acao: 'criar_heroi'; nome: string; classe: Classe; avatar: Avatar }
  | { acao: 'iniciar_missao'; missao: string }
  | { acao: 'tirar_da_fila'; uid: string }
  | { acao: 'fugir' }
  | { acao: 'continuar' }
  | { acao: 'usar_estalagem' }
  | { acao: 'usar_pocao' }
  | { acao: 'definir_pausa'; valor: number | null }
  | { acao: 'equipar'; uid: string; slot?: string }
  | { acao: 'desequipar'; slot: string }
  | { acao: 'distribuir_atributos'; pontos: Partial<Record<Atributo, number>> }
  | { acao: 'trancar'; uid: string }
  | { acao: 'vender_itens'; uids: string[] }
  | { acao: 'vender_material'; id: string; qtd: number }
  | { acao: 'comprar'; id: string; qtd: number }
  | { acao: 'usar_item'; id: string }
  | { acao: 'criar_item'; receita: string; qtd: number; quem: QuemFaz }
  | { acao: 'cancelar_craft'; uid: string };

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
    case 'usar_pocao': r = usarPocao(h, ctx); break;
    case 'definir_pausa': r = definirPausa(h, pedido.valor, ctx); break;
    case 'equipar': r = equipar(h, String(pedido.uid), pedido.slot === undefined ? undefined : String(pedido.slot), ctx); break;
    case 'desequipar': r = desequipar(h, String(pedido.slot), ctx); break;
    case 'distribuir_atributos': r = distribuirAtributos(h, pedido.pontos, ctx); break;
    case 'trancar': r = trancar(h, String(pedido.uid), ctx); break;
    case 'vender_itens': r = venderItens(h, (pedido.uids ?? []).map(String), ctx); break;
    case 'vender_material': r = venderMaterial(h, String(pedido.id), Number(pedido.qtd), ctx); break;
    case 'comprar': r = comprar(h, String(pedido.id), Number(pedido.qtd), ctx); break;
    case 'usar_item': r = usarItem(h, String(pedido.id), ctx); break;
    case 'criar_item': r = criarItem(h, String(pedido.receita), Number(pedido.qtd), pedido.quem, ctx); break;
    case 'cancelar_craft': r = cancelarCraft(h, String(pedido.uid), ctx); break;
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
