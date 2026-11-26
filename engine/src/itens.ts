import { config, item as itemCfg, setDoJogo, type BonusSet, type ItemCfg } from './config';

/** Item como o herói tem: qual item da config, nível do item e refino. */
export interface ItemDoHeroi {
  item: string;
  nivel?: number; // 1–10
  refino?: number; // 0–5
}

/** Soma de tudo que os equipamentos dão. Porcentagens em pontos (2 = 2%), bônus em fração (0,05 = 5%). */
export interface TotaisItens {
  danoArma: number;
  defesaFisica: number;
  defesaMagica: number;
  criticoPorcento: number;
  danoCriticoPorcento: number;
  agilidade: number;
  hp: number;
  bonusXp: number;
  bonusOuro: number;
  /** Modificador do HP perdido na missão (−0,1 = −10%). */
  hpPerdido: number;
}

export const totaisVazios = (): TotaisItens => ({
  danoArma: 0, defesaFisica: 0, defesaMagica: 0, criticoPorcento: 0, danoCriticoPorcento: 0,
  agilidade: 0, hp: 0, bonusXp: 0, bonusOuro: 0, hpPerdido: 0,
});

const A = config.ajustes;

/** Status principal: base do slot × raridade × (1 + 12% × (Nv. exigido − 1)) × nível do item × refino. */
export function valorPrincipal(i: ItemCfg, nivelItem = 1, refino = 0): number {
  const slot = A.slots[i.slot];
  if ('naoCresce' in slot && slot.naoCresce) return slot.base;
  const rar = A.raridade[i.estrelas - 1];
  const bruto =
    slot.base *
    rar.multiplicador *
    (1 + A.itens.crescimentoPorNivelExigido * (i.nivel - 1)) *
    (1 + A.itens.bonusPorNivelDoItem * (nivelItem - 1)) *
    (1 + A.itens.bonusPorRefino * refino);
  return Math.round(bruto);
}

/** Preço que o Comerciante paga (piso): base do slot × raridade × (1 + 20% × (Nv. exigido − 1)). */
export function precoNpc(i: ItemCfg): number {
  const slot = A.slots[i.slot];
  const rar = A.raridade[i.estrelas - 1];
  return Math.round(slot.precoNpcBase * rar.precoNpc * (1 + A.itens.precoNpcCrescimentoPorNivel * (i.nivel - 1)));
}

/** Custo para levar o item ao nível `nivelNovo` (tabela da Evolução × multiplicador da raridade). */
export function custoNivelDoItem(i: ItemCfg, nivelNovo: number) {
  const linha = config.evolucao.nivelDoItem.tabela.find((l) => l.nivel === nivelNovo);
  if (!linha) throw new Error(`Nível do item inválido: ${nivelNovo}`);
  const mults = config.evolucao.nivelDoItem.multiplicadorPorEstrelas as Record<string, number>;
  const m = mults[String(i.estrelas)] ?? 1;
  return { ouro: Math.round(linha.ouro * m), cobre: linha.cobre, ferro: linha.ferro };
}

/** Custo para refinar até `refinoNovo` (1–5). */
export function custoRefino(refinoNovo: number) {
  const linha = config.evolucao.refino.find((r) => r.refino === refinoNovo);
  if (!linha) throw new Error(`Refino inválido: ${refinoNovo}`);
  return { ouro: linha.ouro, itensIguais: 1 };
}

function somarBonus(t: TotaisItens, b: BonusSet | null) {
  if (!b) return;
  if (b.hpMax) t.hp += b.hpMax;
  if (b.defesaFisica) t.defesaFisica += b.defesaFisica;
  if (b.bonusXp) t.bonusXp += b.bonusXp;
  if (b.bonusOuro) t.bonusOuro += b.bonusOuro;
  if (b.hpPerdido) t.hpPerdido += b.hpPerdido;
}

/** Soma os itens equipados, incluindo os bônus de set (2 e 4 peças). */
export function totaisDosEquipados(equipados: ItemDoHeroi[]): TotaisItens {
  const t = totaisVazios();
  const pecasPorSet = new Map<string, number>();

  for (const eq of equipados) {
    const i = itemCfg(eq.item);
    const v = valorPrincipal(i, eq.nivel ?? 1, eq.refino ?? 0);
    switch (A.slots[i.slot].status) {
      case 'dano': t.danoArma += v; break;
      case 'defesaFisica': t.defesaFisica += v; break;
      case 'defesaMagica': t.defesaMagica += v; break;
      case 'criticoPorcento': t.criticoPorcento += v; break;
      case 'hpMax': t.hp += v; break;
      case 'bonusXpPorcento': t.bonusXp += v / 100; break;
    }
    if (i.set) pecasPorSet.set(i.set, (pecasPorSet.get(i.set) ?? 0) + 1);
  }

  for (const [id, pecas] of pecasPorSet) {
    const s = setDoJogo(id);
    if (pecas >= 2) somarBonus(t, s.bonus2);
    if (pecas >= 4) somarBonus(t, s.bonus4);
  }
  return t;
}
