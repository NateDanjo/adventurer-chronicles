import { describe, expect, it } from 'vitest';
import { config, item, valorPrincipal, precoNpc, custoNivelDoItem, custoRefino, totaisDosEquipados } from '../src';

describe('Itens (planilha, guia Itens)', () => {
  for (const i of config.itens) {
    it(`${i.nome}: status ${i.valorEsperado} e preço ${i.precoNpcEsperado}`, () => {
      expect(valorPrincipal(i)).toBe(i.valorEsperado);
      expect(precoNpc(i)).toBe(i.precoNpcEsperado);
    });
  }

  it('nível do item: +8% por nível; refino: +10% por refino', () => {
    const peitoral = item('peitoral-de-ferro'); // 14,14 antes de arredondar
    expect(valorPrincipal(peitoral, 10)).toBe(Math.round(4 * 1.7 * 2.08 * 1.72));
    expect(valorPrincipal(peitoral, 1, 5)).toBe(Math.round(4 * 1.7 * 2.08 * 1.5));
  });
});

describe('Evolução (planilha, guia Evolução)', () => {
  it('custo de nível de um item ★1 é a tabela', () => {
    const i = item('espada-velha');
    for (const l of config.evolucao.nivelDoItem.tabela) {
      expect(custoNivelDoItem(i, l.nivel)).toEqual({ ouro: l.ouro, cobre: l.cobre, ferro: l.ferro });
    }
  });
  it('raridade multiplica o ouro (★3 = 2×)', () => {
    expect(custoNivelDoItem(item('espada-de-cobre'), 2).ouro).toBe(30);
  });
  it('refino R1–R5', () => {
    expect([1, 2, 3, 4, 5].map((r) => custoRefino(r).ouro)).toEqual([50, 100, 200, 400, 800]);
  });
});

describe('Sets', () => {
  const pecas = (set: string) => config.itens.filter((i) => i.set === set).map((i) => ({ item: i.id }));

  it('Defesa física das 4 peças (sem bônus de set): 11 → 16 → 20 → 29 → 39', () => {
    const soPecas = (set: string) =>
      pecas(set).reduce((soma, p) => soma + totaisDosEquipados([p]).defesaFisica, 0);
    expect(['trapos', 'andarilho', 'aventureiro', 'cobre', 'ferro'].map(soPecas)).toEqual([11, 16, 20, 29, 39]);
  });

  it('Cobre e Ferro: bônus de 2 peças soma na Defesa física (+3 / +5)', () => {
    expect(totaisDosEquipados(pecas('cobre')).defesaFisica).toBe(29 + 3);
    expect(totaisDosEquipados(pecas('ferro')).defesaFisica).toBe(39 + 5);
  });

  it('Andarilho: 2 peças HP +5, 4 peças +5% XP', () => {
    expect(totaisDosEquipados(pecas('andarilho').slice(0, 2)).hp).toBe(5);
    expect(totaisDosEquipados(pecas('andarilho').slice(0, 3)).bonusXp).toBe(0);
    expect(totaisDosEquipados(pecas('andarilho')).bonusXp).toBeCloseTo(0.05);
  });

  it('Ferro: 4 peças −10% de HP perdido', () => {
    expect(totaisDosEquipados(pecas('ferro')).hpPerdido).toBeCloseTo(-0.1);
  });
});
