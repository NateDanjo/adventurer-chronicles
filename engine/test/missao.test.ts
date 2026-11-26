import { describe, expect, it } from 'vitest';
import { calcularMissao, fatorDeDano, previsaoHp, travaDaMissao, missao, type HeroiNaMissao } from '../src';

const iniciante: HeroiNaMissao = { poder: 87, hpMax: 100, hp: 100, pocoes: 0 };

describe('Missão', () => {
  it('mesma semente = mesmo resultado (recarregar não muda o loot)', () => {
    const a = calcularMissao('slimes-do-prado', iniciante, 12345);
    const b = calcularMissao('slimes-do-prado', iniciante, 12345);
    expect(a).toEqual(b);
  });

  it('sementes diferentes dão resultados diferentes', () => {
    const ouros = new Set(Array.from({ length: 50 }, (_, s) => calcularMissao('slimes-do-prado', iniciante, s).ouro));
    expect(ouros.size).toBeGreaterThan(5);
  });

  it('Primeiro recado: 15 XP, 10 de ouro, sem dano', () => {
    const r = calcularMissao('primeiro-recado', iniciante, 1);
    expect(r).toMatchObject({ status: 'concluida', xp: 15, ouro: 10, danoRecebido: 0, hpFinal: 100 });
  });

  it('ouro e HP perdido ficam dentro das faixas', () => {
    const m = missao('slimes-do-prado');
    for (let s = 0; s < 500; s++) {
      const r = calcularMissao(m, iniciante, s);
      expect(r.ouro).toBeGreaterThanOrEqual(m.ouro[0]);
      expect(r.ouro).toBeLessThanOrEqual(m.ouro[1]);
      const f = fatorDeDano(m.poderRec, iniciante.poder);
      expect(r.danoRecebido).toBeLessThanOrEqual(m.hp[1] * f + 1e-9);
    }
  });

  it('fator de dano: Poder recomendado ÷ Poder, entre 0,5 e 2', () => {
    expect(fatorDeDano(80, 87)).toBeCloseTo(80 / 87);
    expect(fatorDeDano(250, 87)).toBe(2);
    expect(fatorDeDano(60, 500)).toBe(0.5);
    expect(previsaoHp(missao('lobos-da-orla'), { poder: 75 })).toEqual([30, 100]);
  });

  it('regeneração de 5 HP/h continua durante a missão', () => {
    const r = calcularMissao('aula-na-academia', { ...iniciante, hp: 50 }, 1); // 30 min, sem dano
    expect(r.hpFinal).toBeCloseTo(52.5);
  });

  it('poção é bebida sozinha antes do HP cair abaixo de 30%', () => {
    const fraco: HeroiNaMissao = { poder: 40, hpMax: 100, hp: 60, pocoes: 3 };
    for (let s = 0; s < 200; s++) {
      const r = calcularMissao('ninho-goblin', fraco, s);
      if (r.danoRecebido > 40) expect(r.pocoesUsadas).toBeGreaterThan(0);
    }
  });

  it('HP zerou: não morre, volta com 50% do ouro e parte do espólio', () => {
    const quase: HeroiNaMissao = { poder: 40, hpMax: 100, hp: 10, pocoes: 0 };
    let zerou = 0;
    for (let s = 0; s < 200; s++) {
      const cheio = calcularMissao('ninho-goblin', { ...quase, hp: 100, poder: 9999 }, s);
      const r = calcularMissao('ninho-goblin', quase, s);
      if (r.status !== 'hp_zerou') continue;
      zerou++;
      expect(r.ouro).toBe(Math.floor(cheio.ouro * 0.5));
      expect(r.xp).toBe(cheio.xp);
      const qtd = (l: { qtd: number }[]) => l.reduce((a, b) => a + b.qtd, 0);
      expect(qtd(r.espolio) + qtd(r.perdido)).toBe(qtd(cheio.espolio));
      expect(r.hpFinal).toBeGreaterThanOrEqual(0);
    }
    expect(zerou).toBeGreaterThan(100);
  });

  it('chance de drop bate com a tabela (Essência de slime 80%)', () => {
    let caiu = 0;
    const N = 5000;
    for (let s = 0; s < N; s++) {
      if (calcularMissao('slimes-do-prado', iniciante, s).espolio.some((e) => e.item === 'essencia-de-slime')) caiu++;
    }
    expect(caiu / N).toBeGreaterThan(0.77);
    expect(caiu / N).toBeLessThan(0.83);
  });

  it('bônus de XP e de ouro dos sets entram no resultado', () => {
    const r = calcularMissao('aula-na-academia', { ...iniciante, bonusXp: 0.05 }, 1);
    expect(r.xp).toBe(32); // 30 × 1,05 = 31,5 → 32
  });

  it('requisitos são trava dura', () => {
    const h = { nivel: 1, energia: 60, ferramentas: [] as string[] };
    expect(travaDaMissao(missao('lobos-da-orla'), h)).toBe('nivel');
    expect(travaDaMissao(missao('pedreira-velha'), h)).toBe('ferramenta');
    expect(travaDaMissao(missao('slimes-do-prado'), { ...h, energia: 3 })).toBe('energia');
    expect(travaDaMissao(missao('slimes-do-prado'), h)).toBeNull();
    expect(travaDaMissao(missao('primeiro-recado'), { ...h, missoesFeitas: ['primeiro-recado'] })).toBe('ja_feita');
  });
});
