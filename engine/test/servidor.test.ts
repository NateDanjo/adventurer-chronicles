import { describe, expect, it } from 'vitest';
import { processarAcao, ErroJogo, type CtxAcao } from '../src';

let n = 0;
const ctx = (agora: number): CtxAcao => ({ agora, gerarId: () => `id-${++n}`, novaSemente: () => 7 });
const codigo = (f: () => unknown) => {
  try { f(); } catch (e) { return (e as ErroJogo).codigo; }
  return null;
};

describe('processarAcao (Edge Function)', () => {
  it('sem herói: "estado" devolve null; outras ações dão erro', () => {
    expect(processarAcao(null, { acao: 'estado' }, 'u', ctx(0))).toMatchObject({ estado: null, mudou: false });
    expect(codigo(() => processarAcao(null, { acao: 'fugir' }, 'u', ctx(0)))).toBe('sem_heroi');
  });

  it('criar herói valida nome e classe', () => {
    expect(codigo(() => processarAcao(null, { acao: 'criar_heroi', nome: 'A', classe: 'ladino', avatar: 'masculino' }, 'u', ctx(0)))).toBe('nome_invalido');
    expect(codigo(() => processarAcao(null, { acao: 'criar_heroi', nome: 'Danjo', classe: 'bardo' as never, avatar: 'masculino' }, 'u', ctx(0)))).toBe('classe_invalida');
    const r = processarAcao(null, { acao: 'criar_heroi', nome: 'Danjo', classe: 'mago', avatar: 'feminino' }, 'u', ctx(0));
    expect(r).toMatchObject({ novo: true, mudou: true, estado: { nome: 'Danjo', classe: 'mago', userId: 'u' } });
    expect(codigo(() => processarAcao(r.estado, { acao: 'criar_heroi', nome: 'Outro', classe: 'mago', avatar: 'feminino' }, 'u', ctx(0)))).toBe('ja_tem_heroi');
  });

  it('"estado" sem nada para resolver não pede gravação', () => {
    const { estado } = processarAcao(null, { acao: 'criar_heroi', nome: 'Danjo', classe: 'ladino', avatar: 'masculino' }, 'u', ctx(0));
    expect(processarAcao(estado, { acao: 'estado' }, 'u', ctx(1000)).mudou).toBe(false);
  });

  it('ação desconhecida', () => {
    const { estado } = processarAcao(null, { acao: 'criar_heroi', nome: 'Danjo', classe: 'ladino', avatar: 'masculino' }, 'u', ctx(0));
    expect(codigo(() => processarAcao(estado, { acao: 'voar' } as never, 'u', ctx(0)))).toBe('acao_invalida');
  });
});
