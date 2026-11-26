// Todos os números do jogo vêm de config/*.json (exportados das planilhas).
// Nenhum número de balanceamento fica solto no código.
import ajustes from '../../config/ajustes.json';
import itensCfg from '../../config/itens.json';
import missoesCfg from '../../config/missoes.json';
import dropsCfg from '../../config/drops.json';
import materiaisCfg from '../../config/materiais.json';
import monstrosCfg from '../../config/monstros.json';
import evolucao from '../../config/evolucao.json';
import oficinaCfg from '../../config/oficina.json';

export type Ajustes = typeof ajustes;
export type Evolucao = typeof evolucao;

export type Classe = keyof Ajustes['atributos']['principalPorClasse'];
export type Atributo = 'forca' | 'destreza' | 'resistencia' | 'inteligencia' | 'vitalidade' | 'espirito';
export type Atributos = Record<Atributo, number>;
export type SlotTipo = keyof Ajustes['slots'];
export type Faixa = [number, number];

export type BonusSet = Partial<Record<'hpMax' | 'defesaFisica' | 'bonusXp' | 'bonusOuro' | 'hpPerdido', number>>;

export interface ItemCfg {
  id: string;
  nome: string;
  slot: SlotTipo;
  classe: Classe | 'todas';
  estrelas: number;
  nivel: number;
  set?: string;
  origem: string;
  valorEsperado?: number;
  precoNpcEsperado?: number;
}

export interface SetCfg {
  id: string;
  nome: string;
  bonus2: BonusSet | null;
  bonus4: BonusSet | null;
}

export type Requisito = { nivel?: number; ferramenta?: string } | null;

export interface MissaoCfg {
  id: string;
  nome: string;
  tipo: 'cidade' | 'cacada' | 'coleta' | 'masmorra';
  area: string;
  duracaoMin: number;
  perigo: number;
  requisito: Requisito;
  poderRec: number;
  energia: number;
  hp: Faixa;
  ouro: Faixa;
  xp: number;
  monstros?: string[];
  profissao?: string;
  soUmaVez?: boolean;
  tutorial?: boolean;
}

export interface DropCfg {
  item: string;
  chance: number;
  qtd: Faixa;
}

export interface MonstroCfg {
  id: string;
  nome: string;
  missao: string;
  perigo: number;
  dano: 'fisico' | 'magico';
  abates: Faixa;
}

export type OficioId = 'ferreiro' | 'alquimista' | 'cozinheiro' | 'curtidor';

export interface OficioCfg {
  id: OficioId;
  nome: string;
  icone: string;
  categorias: string[];
}

export interface ReceitaCfg {
  id: string;
  oficio: OficioId;
  /** Item, consumível, material ou ferramenta que sai pronto. */
  resultado: string;
  qtd: number;
  /** Nível do ofício para o próprio herói fazer. */
  nivel: number;
  materiais: Record<string, number>;
  ouro: number;
  minutos: number;
  xp: number;
  /** Ouro extra que o Mestre cobra (por unidade). */
  taxaMestre: number;
  categoria?: string;
}

export const config = {
  ajustes,
  evolucao,
  itens: itensCfg.itens as unknown as ItemCfg[],
  sets: itensCfg.sets as unknown as SetCfg[],
  inicialPorClasse: itensCfg.inicialPorClasse as Record<Classe, string[]>,
  missoes: missoesCfg.missoes as unknown as MissaoCfg[],
  areas: missoesCfg.areas,
  drops: dropsCfg.drops as unknown as Record<string, DropCfg[]>,
  materiais: materiaisCfg.materiais,
  consumiveis: materiaisCfg.consumiveis,
  ferramentas: materiaisCfg.ferramentas,
  monstros: monstrosCfg.monstros as unknown as MonstroCfg[],
  oficina: {
    fila: oficinaCfg.fila,
    nivelMaximo: oficinaCfg.nivelMaximo,
    xpPorNivel: oficinaCfg.xpPorNivel,
    oficios: oficinaCfg.oficios as unknown as OficioCfg[],
    receitas: oficinaCfg.receitas as unknown as ReceitaCfg[],
  },
};

export type Config = typeof config;

function buscar<T extends { id: string }>(lista: T[], id: string, tipo: string): T {
  const achado = lista.find((x) => x.id === id);
  if (!achado) throw new Error(`${tipo} não encontrado na config: ${id}`);
  return achado;
}

export const item = (id: string) => buscar(config.itens, id, 'Item');
export const missao = (id: string) => buscar(config.missoes, id, 'Missão');
export const monstro = (id: string) => buscar(config.monstros, id, 'Monstro');
export const setDoJogo = (id: string) => buscar(config.sets, id, 'Set');

export const receita = (id: string) => buscar(config.oficina.receitas, id, 'Receita');
