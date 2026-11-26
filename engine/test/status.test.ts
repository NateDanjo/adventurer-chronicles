import { describe, expect, it } from 'vitest';
import teste from '../../config/herois-teste.json';
import { calcularStatus, totaisDosEquipados, config, type Classe, type Atributos } from '../src';

describe('Status e Poder dos heróis de exemplo (planilha, guia Poder)', () => {
  for (const h of teste.herois) {
    it(h.nome, () => {
      const s = calcularStatus({ classe: h.classe as Classe, nivel: h.nivel, atributos: h.atributos as Atributos, itens: h.itens });
      const e = h.esperado as Record<string, number>;
      expect(s.poder, 'poder').toBe(e.poder);
      expect(s.hpMax, 'hpMax').toBe(e.hpMax);
      expect(s.dano, 'dano').toBe(e.dano);
      if (e.mpMax !== undefined) expect(s.mpMax, 'mpMax').toBe(e.mpMax);
      if (e.danoMedio !== undefined) expect(s.danoMedio, 'danoMedio').toBeCloseTo(e.danoMedio, 1);
      if (e.chanceCritica !== undefined) expect(s.chanceCritica, 'chanceCritica').toBeCloseTo(e.chanceCritica, 6);
      if (e.esquiva !== undefined) expect(s.esquiva, 'esquiva').toBeCloseTo(e.esquiva, 6);
      if (e.defesaFisica !== undefined) expect(s.defesaFisica, 'defesaFisica').toBeCloseTo(e.defesaFisica, 6);
      if (e.defesaMagica !== undefined) expect(s.defesaMagica, 'defesaMagica').toBeCloseTo(e.defesaMagica, 6);
    });
  }

  it('herói iniciante com os itens reais da config dá o mesmo Poder (87)', () => {
    for (const classe of Object.keys(config.inicialPorClasse) as Classe[]) {
      const itens = totaisDosEquipados(config.inicialPorClasse[classe].map((item) => ({ item })));
      const v = config.ajustes.atributos.valorInicial;
      const at = { forca: v, destreza: v, resistencia: v, inteligencia: v, vitalidade: v, espirito: v };
      expect(calcularStatus({ classe, nivel: 1, atributos: at, itens }).poder, classe).toBe(87);
    }
  });
});
