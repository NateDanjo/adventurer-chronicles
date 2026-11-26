import { describe, expect, it } from 'vitest';
import {
  criarHeroi, criarItem, cancelarCraft, sincronizar, iniciarMissao, ganharXpOficio, xpDoOficio, maximoPossivel,
  migrarSave, receita, config, processarAcao, ErroJogo, type CtxAcao, type EstadoHeroi,
} from '../src';

const MIN = 60_000;
let n = 0;
const ctx = (agora: number): CtxAcao => ({ agora, gerarId: () => `id-${++n}`, novaSemente: () => 42 });

function novo(extra: Partial<EstadoHeroi> = {}): EstadoHeroi {
  return { ...criarHeroi({ id: 'h1', userId: 'u1', nome: 'Danjo', avatar: 'masculino', classe: 'ladino' }, ctx(0)), ...extra };
}
const erro = (f: () => unknown) => {
  try { f(); } catch (e) { return (e as ErroJogo).codigo; }
  return null;
};

describe('config da oficina', () => {
  it('toda receita aponta para algo que existe e para materiais que existem', () => {
    const ids = new Set([...config.itens, ...config.materiais, ...config.consumiveis, ...config.ferramentas].map((x) => x.id));
    for (const r of config.oficina.receitas) {
      expect(ids.has(r.resultado), r.id).toBe(true);
      for (const m of Object.keys(r.materiais)) expect(ids.has(m), `${r.id} → ${m}`).toBe(true);
      expect(config.oficina.oficios.some((o) => o.id === r.oficio)).toBe(true);
    }
  });
});

describe('nível do ofício', () => {
  it('sobe com XP e guarda a sobra', () => {
    expect(ganharXpOficio({ nivel: 1, xp: 30 }, 20)).toMatchObject({ nivel: 2, xp: 10, subiu: 1 });
    expect(ganharXpOficio({ nivel: 1, xp: 0 }, xpDoOficio(1) + xpDoOficio(2))).toMatchObject({ nivel: 3, xp: 0, subiu: 2 });
  });
  it('para no nível máximo', () => {
    expect(ganharXpOficio({ nivel: 10, xp: 0 }, 9999)).toMatchObject({ nivel: 10, xp: 0, subiu: 0 });
  });
});

describe('criar item', () => {
  it('Poção de Vida ×3: paga as ervas, roda na fila e entrega com XP de Alquimista', () => {
    const h0 = novo({ materiais: { 'erva-curativa': 7 } });
    const r = receita('pocao-de-vida');
    let h = criarItem(h0, 'pocao-de-vida', 3, 'voce', ctx(0)).estado;
    expect(h.materiais['erva-curativa']).toBe(1);
    expect(h.oficina[0]).toMatchObject({ qtd: 3, iniciadaEm: 0, terminaEm: r.minutos * 3 * MIN });
    h = sincronizar(h, ctx(r.minutos * 3 * MIN)).estado;
    expect(h.oficina).toHaveLength(0);
    expect(h.materiais['pocao-de-vida']).toBe(3);
    expect(h.oficios.alquimista.xp).toBe(r.xp * 3);
  });

  it('equipamento vai para a bolsa; precisa do nível do ofício', () => {
    const h0 = novo({ materiais: { 'minerio-de-cobre': 20 }, ouro: 500 });
    expect(erro(() => criarItem(h0, 'elmo-de-cobre', 1, 'voce', ctx(0)))).toBe('nivel_oficio');
    const h1 = { ...h0, oficios: { ...h0.oficios, ferreiro: { nivel: 3, xp: 0 } } };
    let h = criarItem(h1, 'elmo-de-cobre', 1, 'voce', ctx(0)).estado;
    expect(h.ouro).toBe(500 - receita('elmo-de-cobre').ouro);
    h = sincronizar(h, ctx(receita('elmo-de-cobre').minutos * MIN)).estado;
    expect(h.itens.some((i) => i.item === 'elmo-de-cobre' && i.slot === null)).toBe(true);
    expect(erro(() => criarItem(h1, 'elmo-de-cobre', 2, 'voce', ctx(0)))).toBe('valor_invalido');
  });

  it('Mestre: precisa da receita, cobra a taxa e não dá XP', () => {
    const h0 = novo({ materiais: { 'minerio-de-cobre': 8 }, ouro: 500 });
    expect(erro(() => criarItem(h0, 'elmo-de-cobre', 1, 'mestre', ctx(0)))).toBe('sem_receita');
    const r = receita('elmo-de-cobre');
    let h = criarItem({ ...h0, receitas: ['elmo-de-cobre'] }, 'elmo-de-cobre', 1, 'mestre', ctx(0)).estado;
    expect(h.ouro).toBe(500 - r.ouro - r.taxaMestre);
    h = sincronizar(h, ctx(r.minutos * MIN)).estado;
    expect(h.oficios.ferreiro.xp).toBe(0);
  });

  it('falta material, falta ouro, ferramenta repetida e fila cheia', () => {
    expect(erro(() => criarItem(novo(), 'pocao-de-vida', 1, 'voce', ctx(0)))).toBe('sem_material');
    const semOuro = novo({ materiais: { 'minerio-de-cobre': 4, 'tora-de-carvalho': 2 } });
    expect(erro(() => criarItem(semOuro, 'picareta', 1, 'voce', ctx(0)))).toBe('sem_ouro');
    expect(erro(() => criarItem({ ...semOuro, ouro: 99, materiais: { ...semOuro.materiais, picareta: 1 } }, 'picareta', 1, 'voce', ctx(0)))).toBe('ja_tem');
    let h = novo({ materiais: { 'erva-curativa': 20 } });
    h = criarItem(h, 'pocao-de-vida', 1, 'voce', ctx(0)).estado;
    h = criarItem(h, 'pocao-de-vida', 1, 'voce', ctx(0)).estado;
    expect(erro(() => criarItem(h, 'pocao-de-vida', 1, 'voce', ctx(0)))).toBe('fila_oficina_cheia');
  });

  it('a 2ª espera e começa quando a 1ª termina', () => {
    let h = novo({ materiais: { 'erva-curativa': 20 } });
    const d = receita('pocao-de-vida').minutos * MIN;
    h = criarItem(h, 'pocao-de-vida', 1, 'voce', ctx(0)).estado;
    h = criarItem(h, 'pocao-de-vida', 2, 'voce', ctx(MIN)).estado;
    expect(h.oficina[1].iniciadaEm).toBeNull();
    h = sincronizar(h, ctx(d + 1)).estado;
    expect(h.oficina[0]).toMatchObject({ qtd: 2, iniciadaEm: d, terminaEm: d + 2 * d });
    h = sincronizar(h, ctx(10 * d)).estado;
    expect(h.materiais['pocao-de-vida']).toBe(3);
  });

  it('cancelar devolve tudo e o próximo começa agora', () => {
    let h = novo({ materiais: { 'erva-curativa': 4 } });
    h = criarItem(h, 'pocao-de-vida', 1, 'voce', ctx(0)).estado;
    h = criarItem(h, 'pocao-de-vida', 1, 'voce', ctx(0)).estado;
    h = cancelarCraft(h, h.oficina[0].uid, ctx(2 * MIN)).estado;
    expect(h.materiais['erva-curativa']).toBe(2);
    expect(h.oficina[0]).toMatchObject({ iniciadaEm: 2 * MIN });
  });

  it('roda junto com a missão', () => {
    let h = novo({ materiais: { 'erva-curativa': 2 } });
    h = iniciarMissao(h, 'primeiro-recado', ctx(0)).estado;
    h = criarItem(h, 'pocao-de-vida', 1, 'voce', ctx(0)).estado;
    expect(h.fila).toHaveLength(1);
    expect(h.oficina).toHaveLength(1);
    const r = sincronizar(h, ctx(60 * MIN));
    expect(r.diario).toHaveLength(1);
    expect(r.estado.oficina).toHaveLength(0);
  });

  it('máximo possível respeita materiais, ouro e limite do pedido', () => {
    const r = receita('pocao-de-vida');
    expect(maximoPossivel(r, { 'erva-curativa': 9 }, 0, 'voce')).toBe(4);
    expect(maximoPossivel(r, { 'erva-curativa': 999 }, 0, 'voce')).toBe(config.oficina.fila.maxPorPedido);
  });
});

describe('save v1 → v2 e servidor', () => {
  it('save antigo ganha a oficina', () => {
    const velho = { ...novo() } as Record<string, unknown>;
    delete velho.oficios; delete velho.receitas; delete velho.oficina;
    velho.save_version = 1;
    const s = migrarSave(velho as { save_version: number }) as unknown as EstadoHeroi;
    expect(s.save_version).toBe(2);
    expect(s.oficina).toEqual([]);
    expect(s.oficios.ferreiro).toEqual({ nivel: 1, xp: 0 });
  });
  it('ações criar_item e cancelar_craft', () => {
    const h = novo({ materiais: { 'erva-curativa': 2 } });
    const a = processarAcao(h, { acao: 'criar_item', receita: 'pocao-de-vida', qtd: 1, quem: 'voce' }, 'u1', ctx(0));
    expect(a.estado!.oficina).toHaveLength(1);
    const b = processarAcao(a.estado, { acao: 'cancelar_craft', uid: a.estado!.oficina[0].uid }, 'u1', ctx(MIN));
    expect(b.estado!.materiais['erva-curativa']).toBe(2);
  });
});
