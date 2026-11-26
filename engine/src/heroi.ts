// Estado completo do herói (o "save"). O servidor carrega isto do banco,
// aplica uma ação (acoes.ts) e grava de volta. A tela só lê.

import { config, type Atributos, type Classe } from './config';
import { totaisDosEquipados } from './itens';
import { calcularStatus, atributosIniciais, type Status } from './status';
import { gravar, type ValorNoTempo } from './regen';
import { SAVE_VERSION } from './save';
import type { ResultadoMissao } from './missao';
import type { OficioId } from './config';
import { oficiosIniciais, type CraftNaFila, type NivelOficio } from './oficina';

export type Avatar = 'masculino' | 'feminino';

export interface ItemNaBolsa {
  uid: string;
  item: string;
  nivel: number;
  refino: number;
  trancado: boolean;
  /** Slot em que está equipado (ex.: "arma", "anel1"), ou null se está na bolsa. */
  slot: string | null;
  obtidoEm: number;
}

/** Fotografia do herói quando a missão começou (trocar equipamento no meio não muda o resultado). */
export interface Snapshot {
  poder: number;
  hpMax: number;
  hp: number;
  bonusXp: number;
  bonusOuro: number;
  hpPerdido: number;
}

export interface MissaoNaFila {
  uid: string;
  missao: string;
  posicao: number;
  status: 'andamento' | 'fila';
  /** ms, hora do servidor. null enquanto espera na fila. */
  iniciadaEm: number | null;
  terminaEm: number | null;
  semente: number;
  energiaGasta: number;
  snapshot: Snapshot | null;
}

export interface EntradaDiario {
  uid: string;
  missao: string;
  status: 'concluida' | 'hp_zerou' | 'fugiu';
  iniciadaEm: number;
  terminadaEm: number;
  resultado: (ResultadoMissao & { nivelAntes: number; nivelDepois: number; perdidoBolsaCheia: { item: string; qtd: number }[]; bolsaDoIniciante?: boolean }) | null;
}

export interface EstadoHeroi {
  save_version: number;
  id: string;
  userId: string;
  nome: string;
  avatar: Avatar;
  classe: Classe;
  nivel: number;
  xp: number;
  atributos: Atributos;
  pontosAtributo: number;
  /** Pontos de habilidade livres por classe. */
  pontosHabilidade: Partial<Record<Classe, number>>;
  ouro: number;
  crystal: number;
  hp: ValorNoTempo;
  mp: ValorNoTempo;
  energia: ValorNoTempo;
  area: string;
  espacosBolsa: number;
  /** Pausa a fila quando o HP está abaixo desta fração (null = nunca). */
  pausarHpAbaixo: number | null;
  filaPausada: boolean;
  missoesFeitas: string[];
  itens: ItemNaBolsa[];
  materiais: Record<string, number>;
  fila: MissaoNaFila[];
  /** Nível e XP de cada ofício da Oficina. */
  oficios: Record<OficioId, NivelOficio>;
  /** Receitas que o herói tem (o Mestre faz sem precisar do nível). */
  receitas: string[];
  /** Fila da oficina (a 1ª está sendo feita). */
  oficina: CraftNaFila[];
  /** Controle de concorrência: sobe 1 a cada gravação. */
  rev: number;
}

/** Regra do nome (proposta no doc primeiros-passos): 3 a 14 letras, sem espaços nem números. */
const REGRA_NOME = /^\p{L}{3,14}$/u;
export const nomeValido = (nome: string) => REGRA_NOME.test(nome);

export const CLASSES = Object.keys(config.ajustes.atributos.principalPorClasse) as Classe[];

export function statusDoHeroi(h: Pick<EstadoHeroi, 'classe' | 'nivel' | 'atributos' | 'itens'>): Status {
  const equipados = h.itens.filter((i) => i.slot).map((i) => ({ item: i.item, nivel: i.nivel, refino: i.refino }));
  return calcularStatus({ classe: h.classe, nivel: h.nivel, atributos: h.atributos, itens: totaisDosEquipados(equipados) });
}

/** Slot do herói onde um item da config entra por padrão. */
function slotInicial(slotTipo: string): string {
  if (slotTipo === 'anel') return 'anel1';
  if (slotTipo === 'corpo') return 'corpo1';
  return slotTipo;
}

export interface CtxAcao {
  agora: number;
  gerarId: () => string;
  novaSemente: () => number;
}

export function criarHeroi(
  dados: { id: string; userId: string; nome: string; avatar: Avatar; classe: Classe },
  ctx: CtxAcao,
): EstadoHeroi {
  const itens: ItemNaBolsa[] = config.inicialPorClasse[dados.classe].map((id) => {
    const cfg = config.itens.find((i) => i.id === id)!;
    return { uid: ctx.gerarId(), item: id, nivel: 1, refino: 0, trancado: false, slot: slotInicial(cfg.slot), obtidoEm: ctx.agora };
  });
  const base = { classe: dados.classe, nivel: 1, atributos: atributosIniciais(), itens };
  const s = statusDoHeroi(base);
  return {
    save_version: SAVE_VERSION,
    ...dados,
    ...base,
    xp: 0,
    pontosAtributo: 0,
    pontosHabilidade: { [dados.classe]: 0 },
    ouro: 0,
    crystal: 0,
    hp: gravar(s.hpMax, ctx.agora),
    mp: gravar(s.mpMax, ctx.agora),
    energia: gravar(config.ajustes.regeneracao.energiaMax, ctx.agora),
    area: config.areas[0].id,
    espacosBolsa: config.ajustes.bolsa.espacosIniciais,
    pausarHpAbaixo: config.ajustes.missoes.pausarComHpAbaixoPadrao,
    filaPausada: false,
    missoesFeitas: [],
    materiais: {},
    fila: [],
    oficios: oficiosIniciais(),
    receitas: [],
    oficina: [],
    rev: 0,
  };
}
