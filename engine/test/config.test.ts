import { describe, expect, it } from 'vitest';
import teste from '../../config/herois-teste.json';
import { config, xpParaOProximo, xpTotalAoChegar } from '../src';

describe('config/herois-teste.json', () => {
  it('tem heróis de exemplo com os 6 atributos na ordem da config', () => {
    expect(teste.herois.length).toBeGreaterThan(0);
    for (const h of teste.herois) {
      expect(Object.keys(h.atributos)).toEqual(config.ajustes.atributos.ordem);
    }
  });

  it('XP para o próximo nível bate com a planilha', () => {
    for (const [nivel, xp] of Object.entries(teste.xpParaOProximo)) {
      expect(xpParaOProximo(Number(nivel)), `Nv. ${nivel}`).toBe(xp);
    }
  });

  it('XP total ao chegar em cada nível bate com a planilha', () => {
    for (const [nivel, xp] of Object.entries(teste.xpTotalAoChegar)) {
      expect(xpTotalAoChegar(Number(nivel)), `Nv. ${nivel}`).toBe(xp);
    }
  });
});

describe('config: tudo o que é citado existe', () => {
  const idsItens = new Set(config.itens.map((i) => i.id));
  const idsMateriais = new Set([...config.materiais, ...config.consumiveis, ...config.ferramentas].map((m) => m.id));
  const idsMissoes = new Set(config.missoes.map((m) => m.id));

  it('drops apontam para missões e itens/materiais da config', () => {
    for (const [missao, lista] of Object.entries(config.drops)) {
      expect(idsMissoes.has(missao), missao).toBe(true);
      for (const d of lista) expect(idsItens.has(d.item) || idsMateriais.has(d.item), d.item).toBe(true);
    }
  });

  it('monstros, áreas, ferramentas e sets citados existem', () => {
    const idsAreas = new Set(config.areas.map((a) => a.id));
    for (const m of config.missoes) {
      expect(idsAreas.has(m.area), m.area).toBe(true);
      for (const mo of m.monstros ?? []) expect(config.monstros.some((x) => x.id === mo), mo).toBe(true);
      if (m.requisito?.ferramenta) expect(idsMateriais.has(m.requisito.ferramenta)).toBe(true);
    }
    for (const i of config.itens) if (i.set) expect(config.sets.some((s) => s.id === i.set), i.set).toBe(true);
  });

  it('itens iniciais de cada classe existem', () => {
    for (const lista of Object.values(config.inicialPorClasse)) for (const id of lista) expect(idsItens.has(id), id).toBe(true);
  });
});
