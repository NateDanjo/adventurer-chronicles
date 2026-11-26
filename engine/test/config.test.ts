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

  it.todo('Poder dos heróis de exemplo (Marco 2)');
});
