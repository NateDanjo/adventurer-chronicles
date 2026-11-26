import { describe, expect, it } from 'vitest';
import { ganharXp, pontosHabilidadeAte, valorAtual, energiaAtual, migrarSave, SAVE_VERSION, horaDoMundo, inicioDoDia } from '../src';

describe('Subir de nível', () => {
  it('a primeira missão (15 XP) sobe para o Nv. 2', () => {
    expect(ganharXp(1, 0, 15)).toMatchObject({ nivel: 2, xp: 0, niveisGanhos: 1, pontosAtributo: 3, pontosHabilidade: 1 });
  });
  it('sobe vários níveis de uma vez e guarda a sobra', () => {
    expect(ganharXp(1, 0, 80)).toMatchObject({ nivel: 3, xp: 10, niveisGanhos: 2, pontosAtributo: 6, pontosHabilidade: 2 });
  });
  it('1º ponto de habilidade só no Nv. 2; 9 pontos no Nv. 10', () => {
    expect(pontosHabilidadeAte(1)).toBe(0);
    expect(pontosHabilidadeAte(2)).toBe(1);
    expect(pontosHabilidadeAte(10)).toBe(9);
  });
  it('para no nível máximo da Fase 1 (10)', () => {
    const r = ganharXp(9, 0, 5000);
    expect(r.nivel).toBe(10);
    expect(r.xp).toBe(0);
    expect(r.xpDescartado).toBe(5000 - 975);
  });
});

describe('Regeneração calculada na leitura', () => {
  const H = 3_600_000;
  it('HP: +5/h, sem passar do máximo', () => {
    expect(valorAtual({ valor: 50, em: 0 }, 5, 100, 2 * H)).toBe(60);
    expect(valorAtual({ valor: 98, em: 0 }, 5, 100, 2 * H)).toBe(100);
  });
  it('energia: +10/h até 60', () => {
    expect(energiaAtual({ valor: 0, em: 0 }, 3 * H)).toBe(30);
    expect(energiaAtual({ valor: 0, em: 0 }, 10 * H)).toBe(60);
  });
  it('relógio para trás não tira nada', () => {
    expect(valorAtual({ valor: 50, em: 10 * H }, 5, 100, 0)).toBe(50);
  });
});

describe('Save', () => {
  it('save sem versão vira a versão atual', () => {
    expect(migrarSave({ save_version: 0 }).save_version).toBe(SAVE_VERSION);
  });
  it('save mais novo que o jogo dá erro', () => {
    expect(() => migrarSave({ save_version: SAVE_VERSION + 1 })).toThrow();
  });
});

describe('Hora do mundo', () => {
  it('1 hora do mundo = 175 s reais', () => {
    expect(horaDoMundo(0)).toEqual({ hora: 0, minuto: 0 });
    expect(horaDoMundo(175_000)).toEqual({ hora: 1, minuto: 0 });
  });
  it('reset diário às 00:00 UTC', () => {
    const agora = Date.UTC(2026, 10, 26, 23, 59);
    expect(inicioDoDia(agora)).toBe(Date.UTC(2026, 10, 26));
  });
});
