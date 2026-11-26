import { describe, expect, it } from 'vitest';
import {
  criarHeroi, equipar, desequipar, distribuirAtributos, trancar, venderItens, venderMaterial, comprar, usarItem,
  statusDoHeroi, leitura, processarAcao, precoNpc, item, iniciarMissao, sincronizar,
  type CtxAcao, type EstadoHeroi, type ErroJogo,
} from '../src';

let n = 0;
const ctx = (agora = 0): CtxAcao => ({ agora, gerarId: () => `id-${++n}`, novaSemente: () => 7 });
const novo = (classe: 'ladino' | 'paladino' = 'ladino'): EstadoHeroi =>
  criarHeroi({ id: 'h1', userId: 'u1', nome: 'Danjo', avatar: 'masculino', classe }, ctx());
const erro = (f: () => unknown) => { try { f(); } catch (e) { return (e as ErroJogo).codigo; } return null; };
const naBolsa = (h: EstadoHeroi, id: string, nivel = 1): EstadoHeroi => ({
  ...h, nivel, itens: [...h.itens, { uid: `b-${id}`, item: id, nivel: 1, refino: 0, trancado: false, slot: null, obtidoEm: 0 }],
});

describe('equipar', () => {
  it('troca a peça: a antiga volta para a bolsa e o Poder muda', () => {
    const h0 = naBolsa(novo(), 'capuz-do-andarilho', 2);
    const antes = statusDoHeroi(h0).defesaFisica;
    const h = equipar(h0, 'b-capuz-do-andarilho', undefined, ctx()).estado;
    expect(h.itens.find((i) => i.uid === 'b-capuz-do-andarilho')!.slot).toBe('cabeca');
    expect(h.itens.find((i) => i.item === 'capuz-de-trapos')!.slot).toBeNull();
    expect(statusDoHeroi(h).defesaFisica).toBe(antes + 1);
  });
  it('trava por nível e por classe', () => {
    expect(erro(() => equipar(naBolsa(novo(), 'capuz-do-andarilho', 1), 'b-capuz-do-andarilho', undefined, ctx()))).toBe('nivel');
    expect(erro(() => equipar(naBolsa(novo('ladino'), 'escudo-de-madeira', 2), 'b-escudo-de-madeira', undefined, ctx()))).toBe('outra_classe');
  });
  it('anel vai para o 1º espaço livre', () => {
    let h = naBolsa(naBolsa(novo(), 'anel-de-cobre', 6), 'anel-de-ferro', 10);
    h = equipar(h, 'b-anel-de-cobre', undefined, ctx()).estado;
    h = equipar(h, 'b-anel-de-ferro', undefined, ctx()).estado;
    expect(h.itens.filter((i) => i.slot?.startsWith('anel')).map((i) => i.slot).sort()).toEqual(['anel1', 'anel2']);
    expect(erro(() => equipar(h, 'b-anel-de-cobre', 'cabeca', ctx()))).toBe('ja_equipado');
  });
  it('desequipar precisa de espaço na bolsa', () => {
    const h = desequipar(novo(), 'cabeca', ctx()).estado;
    expect(h.itens.find((i) => i.item === 'capuz-de-trapos')!.slot).toBeNull();
    expect(erro(() => desequipar({ ...novo(), espacosBolsa: 0 }, 'cabeca', ctx()))).toBe('bolsa_cheia');
    expect(erro(() => desequipar(novo(), 'anel1', ctx()))).toBe('slot_vazio');
  });
});

describe('atributos', () => {
  it('gasta os pontos e o HP máx sobe junto com o HP atual', () => {
    const h0 = { ...novo(), pontosAtributo: 3 };
    const h = distribuirAtributos(h0, { vitalidade: 2, destreza: 1 }, ctx()).estado;
    expect(h.atributos).toMatchObject({ vitalidade: 7, destreza: 6 });
    expect(h.pontosAtributo).toBe(0);
    expect(leitura(h, 0)).toMatchObject({ hp: 116 });
    expect(erro(() => distribuirAtributos(h0, { forca: 4 }, ctx()))).toBe('sem_pontos');
    expect(erro(() => distribuirAtributos(h0, { forca: -1 }, ctx()))).toBe('valor_invalido');
    expect(erro(() => distribuirAtributos(h0, { sorte: 1 } as never, ctx()))).toBe('valor_invalido');
  });
});

describe('comerciante', () => {
  it('compra poção e ferramenta, sem ouro dá erro', () => {
    let h = { ...novo(), ouro: 200 };
    h = comprar(h, 'pocao-de-vida', 3, ctx()).estado;
    expect(h).toMatchObject({ ouro: 155, materiais: { 'pocao-de-vida': 3 } });
    h = comprar(h, 'picareta', 1, ctx()).estado;
    expect(h.ouro).toBe(35);
    expect(erro(() => comprar(h, 'picareta', 1, ctx()))).toBe('ja_tem');
    expect(erro(() => comprar(h, 'pocao-de-vida', 3, ctx()))).toBe('sem_ouro');
    expect(erro(() => comprar(h, 'racao-de-viagem', 1, ctx()))).toBe('nao_vende');
  });
  it('vende equipamento pelo piso; trancado e equipado não vendem', () => {
    const h0 = naBolsa(novo(), 'capuz-do-andarilho', 2);
    const h = venderItens(h0, ['b-capuz-do-andarilho'], ctx()).estado;
    expect(h.ouro).toBe(precoNpc(item('capuz-do-andarilho')));
    expect(h.itens.some((i) => i.uid === 'b-capuz-do-andarilho')).toBe(false);
    const tr = trancar(h0, 'b-capuz-do-andarilho', ctx()).estado;
    expect(erro(() => venderItens(tr, ['b-capuz-do-andarilho'], ctx()))).toBe('trancado');
    const arma = h0.itens.find((i) => i.slot === 'arma')!.uid;
    expect(erro(() => venderItens(h0, [arma], ctx()))).toBe('ja_equipado');
  });
  it('vende material', () => {
    const h = venderMaterial({ ...novo(), materiais: { 'essencia-de-slime': 5 } }, 'essencia-de-slime', 3, ctx()).estado;
    expect(h).toMatchObject({ ouro: 12, materiais: { 'essencia-de-slime': 2 } });
    expect(erro(() => venderMaterial(h, 'essencia-de-slime', 3, ctx()))).toBe('sem_qtd');
  });
  it('ração dá energia', () => {
    const h0 = { ...novo(), energia: { valor: 10, em: 0 }, materiais: { 'racao-de-viagem': 1 } };
    const h = usarItem(h0, 'racao-de-viagem', ctx()).estado;
    expect(leitura(h, 0).energia).toBe(15);
    expect(h.materiais['racao-de-viagem']).toBeUndefined();
  });
});

describe('ponta a ponta pelo roteador', () => {
  it('criar → primeiro recado → nível 2 → atributos → comprar → vender', () => {
    let e = processarAcao(null, { acao: 'criar_heroi', nome: 'Danjo', classe: 'ladino', avatar: 'feminino' }, 'u1', ctx(0)).estado!;
    e = processarAcao(e, { acao: 'iniciar_missao', missao: 'primeiro-recado' }, 'u1', ctx(0)).estado!;
    const r = processarAcao(e, { acao: 'coletar' }, 'u1', ctx(61_000));
    e = r.estado!;
    expect(r.diario[0].resultado!.bolsaDoIniciante).toBe(true);
    expect(e).toMatchObject({ nivel: 2, pontosAtributo: 3, ouro: 60 });
    expect(e.materiais).toMatchObject({ 'pocao-de-vida': 3, 'racao-de-viagem': 2 });
    e = processarAcao(e, { acao: 'distribuir_atributos', pontos: { destreza: 3 } }, 'u1', ctx(62_000)).estado!;
    e = processarAcao(e, { acao: 'comprar', id: 'pocao-de-vida', qtd: 2 }, 'u1', ctx(63_000)).estado!;
    e = processarAcao(e, { acao: 'vender_material', id: 'racao-de-viagem', qtd: 1 }, 'u1', ctx(64_000)).estado!;
    expect(e).toMatchObject({ ouro: 40, atributos: { destreza: 8 } });
  });
  it('trocar equipamento no meio da missão não muda o resultado', () => {
    const h0 = naBolsa(novo(), 'capuz-do-andarilho', 3);
    const a = iniciarMissao(h0, 'slimes-do-prado', ctx(0)).estado;
    const b = equipar(a, 'b-capuz-do-andarilho', undefined, ctx(1000)).estado;
    const ra = sincronizar(a, ctx(3_600_000)).diario[0].resultado!;
    const rb = sincronizar(b, ctx(3_600_000)).diario[0].resultado!;
    expect(rb.ouro).toBe(ra.ouro);
    expect(rb.hpFinal).toBe(ra.hpFinal);
  });
});
