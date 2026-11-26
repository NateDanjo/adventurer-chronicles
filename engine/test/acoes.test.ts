import { describe, expect, it } from 'vitest';
import {
  criarHeroi, sincronizar, iniciarMissao, tirarDaFila, fugir, continuarFila, usarEstalagem, definirPausa,
  leitura, nomeValido, statusDoHeroi, ErroJogo, usarPocao, previsaoMissao, missao, type CtxAcao, type EstadoHeroi,
} from '../src';

const MIN = 60_000;
const HORA = 60 * MIN;
let n = 0;
const ctx = (agora: number): CtxAcao => ({ agora, gerarId: () => `id-${++n}`, novaSemente: () => 42 });

function novo(classe: 'ladino' | 'paladino' = 'ladino'): EstadoHeroi {
  return criarHeroi({ id: 'h1', userId: 'u1', nome: 'Danjo', avatar: 'masculino', classe }, ctx(0));
}

const erro = (f: () => unknown) => {
  try { f(); } catch (e) { return (e as ErroJogo).codigo; }
  return null;
};

describe('criar herói', () => {
  it('começa com arma + Trapos equipados, HP/MP/energia cheios e Poder 87', () => {
    const h = novo();
    expect(h.itens.map((i) => i.slot)).toEqual(['arma', 'cabeca', 'peito', 'pernas', 'pes']);
    expect(statusDoHeroi(h).poder).toBe(87);
    expect(leitura(h, 0)).toMatchObject({ hp: 100, mp: 30, energia: 60 });
  });
  it('regra do nome', () => {
    expect(nomeValido('Danjo')).toBe(true);
    expect(nomeValido('Jo')).toBe(false);
    expect(nomeValido('Dan Jo')).toBe(false);
    expect(nomeValido('Danjo1')).toBe(false);
    expect(nomeValido('Ângela')).toBe(true);
  });
});

describe('missão do começo ao fim', () => {
  it('Primeiro recado: começa já, termina em 1 min, sobe para o Nv. 2 e vira "feita"', () => {
    let h = iniciarMissao(novo(), 'primeiro-recado', ctx(0)).estado;
    expect(h.fila[0]).toMatchObject({ status: 'andamento', iniciadaEm: 0, terminaEm: MIN });

    expect(sincronizar(h, ctx(MIN - 1)).diario).toHaveLength(0); // ainda não terminou
    const r = sincronizar(h, ctx(MIN));
    h = r.estado;
    expect(r.diario[0]).toMatchObject({ missao: 'primeiro-recado', status: 'concluida' });
    expect(h).toMatchObject({ nivel: 2, xp: 0, ouro: 60, pontosAtributo: 3, missoesFeitas: ['primeiro-recado'] });
    expect(h.pontosHabilidade.ladino).toBe(1);
    expect(h.fila).toHaveLength(0);
    expect(erro(() => iniciarMissao(h, 'primeiro-recado', ctx(2 * MIN)))).toBe('ja_feita');
  });

  it('sincronizar duas vezes não dá a recompensa duas vezes', () => {
    const h = iniciarMissao(novo(), 'recados-na-cidade', ctx(0)).estado;
    const a = sincronizar(h, ctx(HORA)).estado;
    const b = sincronizar(a, ctx(2 * HORA));
    expect(b.diario).toHaveLength(0);
    expect(b.estado.ouro).toBe(a.ouro);
  });

  it('não muda o estado original (a ação devolve uma cópia)', () => {
    const h = novo();
    iniciarMissao(h, 'slimes-do-prado', ctx(0));
    expect(h.fila).toHaveLength(0);
  });

  it('gasta energia ao iniciar; trava sem energia', () => {
    const h = iniciarMissao(novo(), 'slimes-do-prado', ctx(0)).estado; // 4
    expect(leitura(h, 0).energia).toBe(56);
    const pobre = { ...novo(), energia: { valor: 1, em: 0 } };
    expect(erro(() => iniciarMissao(pobre, 'slimes-do-prado', ctx(0)))).toBe('energia');
  });

  it('requisitos e missão inexistente', () => {
    expect(erro(() => iniciarMissao(novo(), 'lobos-da-orla', ctx(0)))).toBe('nivel');
    expect(erro(() => iniciarMissao(novo(), 'pedreira-velha', ctx(0)))).toBe('ferramenta');
    expect(erro(() => iniciarMissao(novo(), 'nao-existe', ctx(0)))).toBe('missao_inexistente');
  });
});

describe('fila', () => {
  it('Nv. 1: 1 espaço na fila; a próxima começa quando a anterior termina', () => {
    let h = iniciarMissao(novo(), 'recados-na-cidade', ctx(0)).estado; // 10 min
    h = iniciarMissao(h, 'slimes-do-prado', ctx(MIN)).estado; // vai para a fila
    expect(h.fila.map((f) => f.status)).toEqual(['andamento', 'fila']);
    expect(erro(() => iniciarMissao(h, 'aula-na-academia', ctx(2 * MIN)))).toBe('fila_cheia');

    const r = sincronizar(h, ctx(10 * MIN));
    expect(r.diario).toHaveLength(1);
    expect(r.estado.fila[0]).toMatchObject({ missao: 'slimes-do-prado', status: 'andamento', iniciadaEm: 10 * MIN, terminaEm: 30 * MIN });
  });

  it('voltando depois de muito tempo, resolve a fila inteira em ordem', () => {
    let h = iniciarMissao(novo(), 'recados-na-cidade', ctx(0)).estado;
    h = iniciarMissao(h, 'aula-na-academia', ctx(0)).estado;
    const r = sincronizar(h, ctx(10 * HORA));
    expect(r.diario.map((d) => d.missao)).toEqual(['recados-na-cidade', 'aula-na-academia']);
    expect(r.diario[1].iniciadaEm).toBe(10 * MIN);
    expect(r.estado.fila).toHaveLength(0);
  });

  it('tirar da fila devolve a energia', () => {
    let h = iniciarMissao(novo(), 'recados-na-cidade', ctx(0)).estado;
    h = iniciarMissao(h, 'slimes-do-prado', ctx(0)).estado;
    const antes = leitura(h, 0).energia;
    const uid = h.fila.find((f) => f.status === 'fila')!.uid;
    h = tirarDaFila(h, uid, ctx(0)).estado;
    expect(leitura(h, 0).energia).toBe(antes + 4);
    expect(h.fila).toHaveLength(1);
  });

  it('pausa por HP baixo e continua', () => {
    let h = novo();
    h.hp = { valor: 20, em: 0 }; // 20% < 30%
    h = iniciarMissao(h, 'recados-na-cidade', ctx(0)).estado;
    h = iniciarMissao(h, 'aula-na-academia', ctx(0)).estado;
    h = sincronizar(h, ctx(HORA)).estado;
    expect(h.filaPausada).toBe(true);
    expect(h.fila[0].status).toBe('fila');

    h = continuarFila(h, ctx(HORA)).estado;
    expect(h.filaPausada).toBe(false);
    expect(h.fila[0]).toMatchObject({ status: 'andamento', iniciadaEm: HORA });
  });

  it('pausa desligada: segue mesmo com HP baixo', () => {
    let h = definirPausa(novo(), null, ctx(0)).estado;
    h.hp = { valor: 20, em: 0 };
    h = iniciarMissao(h, 'recados-na-cidade', ctx(0)).estado;
    h = iniciarMissao(h, 'aula-na-academia', ctx(0)).estado;
    h = sincronizar(h, ctx(15 * MIN)).estado;
    expect(h.fila[0].status).toBe('andamento');
  });
});

describe('fugir', () => {
  it('perde espólio e energia, sai da missão e a fila anda', () => {
    let h = iniciarMissao(novo(), 'slimes-do-prado', ctx(0)).estado;
    h = iniciarMissao(h, 'recados-na-cidade', ctx(0)).estado;
    const r = fugir(h, ctx(5 * MIN));
    expect(r.diario[0]).toMatchObject({ status: 'fugiu', resultado: null });
    expect(r.estado.ouro).toBe(0);
    expect(leitura(r.estado, 5 * MIN).energia).toBeLessThan(60);
    expect(r.estado.fila[0]).toMatchObject({ missao: 'recados-na-cidade', status: 'andamento', iniciadaEm: 5 * MIN });
  });
  it('sem missão não foge', () => {
    expect(erro(() => fugir(novo(), ctx(0)))).toBe('sem_missao');
  });
});

describe('estalagem', () => {
  it('cura HP e MP por 25 de ouro', () => {
    let h = { ...novo(), ouro: 30, hp: { valor: 10, em: 0 }, mp: { valor: 0, em: 0 } };
    h = usarEstalagem(h, ctx(0)).estado;
    expect(h.ouro).toBe(5);
    expect(leitura(h, 0)).toMatchObject({ hp: 100, mp: 30 });
  });
  it('sem ouro ou em missão: não pode', () => {
    expect(erro(() => usarEstalagem(novo(), ctx(0)))).toBe('sem_ouro');
    const h = iniciarMissao({ ...novo(), ouro: 100 }, 'recados-na-cidade', ctx(0)).estado;
    expect(erro(() => usarEstalagem(h, ctx(MIN)))).toBe('em_missao');
  });
});

describe('poção pelo botão', () => {
  it('cura 40, gasta 1 e não passa do máximo', () => {
    let h: EstadoHeroi = { ...novo(), hp: { valor: 50, em: 0 }, materiais: { 'pocao-de-vida': 2 } };
    h = usarPocao(h, ctx(0)).estado;
    expect(leitura(h, 0).hp).toBe(90);
    expect(h.materiais['pocao-de-vida']).toBe(1);
    h = usarPocao(h, ctx(0)).estado;
    expect(leitura(h, 0).hp).toBe(100);
    expect(h.materiais['pocao-de-vida']).toBeUndefined();
  });
  it('sem poção, HP cheio ou em missão: não pode', () => {
    expect(erro(() => usarPocao({ ...novo(), hp: { valor: 50, em: 0 } }, ctx(0)))).toBe('sem_pocao');
    expect(erro(() => usarPocao({ ...novo(), materiais: { 'pocao-de-vida': 1 } }, ctx(0)))).toBe('hp_cheio');
    const emMissao = iniciarMissao({ ...novo(), hp: { valor: 50, em: 0 }, materiais: { 'pocao-de-vida': 1 } }, 'recados-na-cidade', ctx(0)).estado;
    expect(erro(() => usarPocao(emMissao, ctx(MIN)))).toBe('em_missao');
  });
});

describe('previsão para você', () => {
  it('Lobos com Poder 75 e 100 HP: perda 25–95 (já com a regeneração de 1h), risco alto', () => {
    const p = previsaoMissao(missao('lobos-da-orla'), { poder: 75, hp: 100, hpMax: 100 });
    expect(p.perda).toEqual([25, 95]);
    expect(p.voltaCom).toEqual([5, 75]);
    expect(p.risco).toBe(2);
  });
  it('missão sem dano: risco 0', () => {
    expect(previsaoMissao(missao('recados-na-cidade'), { poder: 87, hp: 100, hpMax: 100 }).risco).toBe(0);
  });
});

describe('espólio e bolsa', () => {
  it('material vira moeda; equipamento ocupa a bolsa; bolsa cheia deixa para trás', () => {
    // procura uma semente da Guarda noturna que dê peça do Andarilho
    for (let s = 0; s < 3000; s++) {
      let h = { ...novo(), nivel: 2 };
      h.espacosBolsa = 0;
      h = iniciarMissao(h, 'guarda-noturna', { ...ctx(0), novaSemente: () => s }).estado;
      const d = sincronizar(h, ctx(9 * HORA)).diario[0];
      const peca = d.resultado!.espolio.find((e) => e.item.endsWith('-do-andarilho') || e.item === 'escudo-de-madeira');
      if (!peca) continue;
      expect(d.resultado!.perdidoBolsaCheia.length).toBeGreaterThan(0);
      return;
    }
    throw new Error('nenhuma semente deu peça');
  });
});
