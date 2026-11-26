// Personagem (v3, enxuta): faixa do herói, Poder + Combate/Atributos à esquerda,
// equipamento no meio e detalhe/troca do slot à direita.
import { useState } from 'react';
import {
  config, item as itemCfg, calcularStatus, statusDoHeroi, totaisDosEquipados, travaDeEquipar, slotsDoTipo, tipoDoSlot,
  type Atributo, type EstadoHeroi, type Status,
} from '@hero/engine';
import { useJogo } from '../store';
import { useHeroiAgora } from '../ui/tempo';
import { nomeDe, num, Tip } from '../ui/comum';
import { Cartao, Dif, Estrelas, NOME_SLOT, SlotVazio, poderComTroca, principalDe } from '../ui/itens';
import FaixaHeroi from '../components/FaixaHeroi';

const A = config.ajustes;
const ATR: Record<Atributo, { nome: string; da: string }> = {
  forca: { nome: 'Força', da: 'Dano (Paladino)' },
  destreza: { nome: 'Destreza', da: 'Dano, crítico, esquiva' },
  resistencia: { nome: 'Resistência', da: 'Def. física' },
  inteligencia: { nome: 'Inteligência', da: 'Dano mágico, def. mágica' },
  vitalidade: { nome: 'Vitalidade', da: 'HP máx' },
  espirito: { nome: 'Espírito', da: 'MP máx' },
};
const ORDEM = A.atributos.ordem as Atributo[];

const GRUPOS = [
  ['ARMAS', ['arma', 'secundaria', 'artefato']],
  ['ARMADURA', ['cabeca', 'peito', 'pernas', 'pes', 'maos']],
  ['ACESSÓRIOS', ['anel1', 'anel2', 'amuleto', 'corpo1', 'corpo2']],
] as const;

function statusCom(h: EstadoHeroi, extra: Partial<Record<Atributo, number>>): Status {
  const atributos = { ...h.atributos };
  for (const k of ORDEM) atributos[k] += extra[k] ?? 0;
  const eq = h.itens.filter((i) => i.slot).map((i) => ({ item: i.item, nivel: i.nivel, refino: i.refino }));
  return calcularStatus({ classe: h.classe, nivel: h.nivel, atributos, itens: totaisDosEquipados(eq) });
}

export default function Personagem() {
  const { heroi } = useHeroiAgora();
  const [guia, setGuia] = useState<'combate' | 'atributos'>(() => (heroi && heroi.pontosAtributo > 0 ? 'atributos' : 'combate'));
  const [slot, setSlot] = useState<string>('arma');
  const [extra, setExtra] = useState<Partial<Record<Atributo, number>>>({});
  if (!heroi) return null;

  const agora = statusDoHeroi(heroi);
  const prev = statusCom(heroi, extra);
  const usados = Object.values(extra).reduce((a, b) => a + (b ?? 0), 0);

  return (
    <>
      <div className="mis-head">
        <FaixaHeroi />
        <div className="rule" />
        <div className="ptitle"><div className="kicker">FICHA DO HERÓI</div><div className="pt">Personagem</div></div>
      </div>
      <main className="tl-main per-grid">
        <section className="panel per-esq">
          <div className="poder">
            <span className="kicker">PODER</span>
            <b>{num(prev.poder)}</b>
            {usados > 0 && <Dif v={prev.poder - agora.poder} />}
          </div>
          <div className="gtabs">
            <button className={`gtab${guia === 'combate' ? ' on' : ''}`} onClick={() => setGuia('combate')}>Combate</button>
            <button className={`gtab${guia === 'atributos' ? ' on' : ''}`} onClick={() => setGuia('atributos')}>
              Atributos {heroi.pontosAtributo > 0 && <i className="selo">+{heroi.pontosAtributo}</i>}
            </button>
          </div>
          {guia === 'combate' ? (
            <Combate s={prev} antes={usados ? agora : null} />
          ) : (
            <Atributos heroi={heroi} extra={extra} setExtra={setExtra} usados={usados} />
          )}
        </section>

        <section className="panel per-eq">
          {GRUPOS.map(([nome, slots]) => (
            <div key={nome} className="eqgrupo">
              <h2>{nome}</h2>
              <div className="eqlinha">
                {slots.map((s) => {
                  const it = heroi.itens.find((i) => i.slot === s);
                  return (
                    <div key={s} className="slotwrap">
                      {it ? (
                        <Cartao id={it.item} estrelas={itemCfg(it.item).estrelas} refino={it.refino} nivel={it.nivel} sel={slot === s} onClick={() => setSlot(s)} />
                      ) : (
                        <SlotVazio slot={s} sel={slot === s} onClick={() => setSlot(s)} />
                      )}
                      <span className="sl">{NOME_SLOT[s]}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        <DetalheSlot heroi={heroi} slot={slot} />
      </main>
    </>
  );
}

function Combate({ s, antes }: { s: Status; antes: Status | null }) {
  const pc = (v: number) => Math.round(v * 1000) / 10;
  const linhas: [string, number, number | null, boolean?][] = [
    ['HP máx', s.hpMax, antes?.hpMax ?? null],
    ['MP máx', s.mpMax, antes?.mpMax ?? null],
    ['Dano', s.dano, antes?.dano ?? null],
    ['Dano médio', Math.round(s.danoMedio * 10) / 10, antes ? Math.round(antes.danoMedio * 10) / 10 : null],
    ['Chance crítica', pc(s.chanceCritica), antes ? pc(antes.chanceCritica) : null, true],
    ['Dano crítico', pc(s.danoCritico), antes ? pc(antes.danoCritico) : null, true],
    ['Esquiva', pc(s.esquiva), antes ? pc(antes.esquiva) : null, true],
    ['Def. física', s.defesaFisica, antes?.defesaFisica ?? null],
    ['Def. mágica', s.defesaMagica, antes?.defesaMagica ?? null],
    ['Bônus XP', pc(s.bonusXp), antes ? pc(antes.bonusXp) : null, true],
    ['Bônus ouro', pc(s.bonusOuro), antes ? pc(antes.bonusOuro) : null, true],
  ];
  return (
    <div className="stlist">
      {linhas.map(([n, v, a, p]) => (
        <div key={n} className="sub">
          <span>{n}</span>
          <b>{a !== null && a !== v && <span className="was">{a}{p ? '%' : ''} → </span>}{v}{p ? '%' : ''}</b>
        </div>
      ))}
    </div>
  );
}

function Atributos({ heroi, extra, setExtra, usados }: {
  heroi: EstadoHeroi; extra: Partial<Record<Atributo, number>>;
  setExtra: (e: Partial<Record<Atributo, number>>) => void; usados: number;
}) {
  const { pedir, ocupado, erro } = useJogo();
  const livres = heroi.pontosAtributo - usados;
  const principal = A.atributos.principalPorClasse[heroi.classe] as Atributo;
  const mudar = (k: Atributo, d: number) => setExtra({ ...extra, [k]: Math.max(0, (extra[k] ?? 0) + d) });
  const confirmar = async () => { if (await pedir({ acao: 'distribuir_atributos', pontos: extra })) setExtra({}); };
  return (
    <div className="atrs">
      <div className="livres">
        <span>Pontos livres</span><b className={livres ? 'tem' : ''}>{livres}</b>
        <Tip>+{A.nivel.pontosAtributoPorNivel} por nível.</Tip>
      </div>
      {ORDEM.map((k) => {
        const v = heroi.atributos[k], e = extra[k] ?? 0;
        return (
          <div key={k} className={`attr${k === principal ? ' prin' : ''}`}>
            <div className="t">
              <div className="n">{ATR[k].nome}</div>
              <div className="e">{ATR[k].da}</div>
            </div>
            <button className="pm" disabled={!e} onClick={() => mudar(k, -1)}>−</button>
            <div className="v">{v + e}{e > 0 && <small className="up">+{e}</small>}</div>
            <button className="pm" disabled={livres <= 0} onClick={() => mudar(k, 1)}>+</button>
          </div>
        );
      })}
      <div className="acoes">
        <div className="d-actions">
          <button className="btn ghost" disabled={!usados} onClick={() => setExtra({})}>Desfazer</button>
          <button className="btn ghost" disabled={livres <= 0} onClick={() => setExtra({ ...extra, [principal]: (extra[principal] ?? 0) + livres })}>
            Tudo em {ATR[principal].nome}
          </button>
        </div>
        <button className="btn prim" disabled={!usados || ocupado} onClick={confirmar}>Confirmar</button>
      </div>
      {erro && <div className="note erro-linha">{erro}</div>}
    </div>
  );
}

function DetalheSlot({ heroi, slot }: { heroi: EstadoHeroi; slot: string }) {
  const { pedir, ocupado, erro } = useJogo();
  const [pag, setPag] = useState(0);
  const it = heroi.itens.find((i) => i.slot === slot);
  const tipo = tipoDoSlot(slot);
  const opcoes = heroi.itens
    .filter((i) => !i.slot && itemCfg(i.item).slot === tipo)
    .map((i) => ({ i, cfg: itemCfg(i.item), trava: travaDeEquipar(heroi, itemCfg(i.item)), poder: poderComTroca(heroi, i.uid, slot).poder }))
    .sort((a, b) => b.poder - a.poder);
  const base = statusDoHeroi(heroi).poder;
  const POR = 4;
  const vis = opcoes.slice(pag * POR, (pag + 1) * POR);
  const cfg = it ? itemCfg(it.item) : null;
  const p = it ? principalDe(it) : null;
  const setCfg = cfg?.set ? config.sets.find((s) => s.id === cfg.set) : null;
  const pecasSet = setCfg ? heroi.itens.filter((i) => i.slot && itemCfg(i.item).set === setCfg.id).length : 0;

  return (
    <aside className="detail per-det">
      <div className={`d-top r${cfg?.estrelas ?? 1}`}>
        <div className="d-name">{it ? nomeDe(it.item) : NOME_SLOT[slot]}</div>
        <div className="d-type">{NOME_SLOT[slot]}{it ? ` · Nv. ${it.nivel}` : ' · vazio'}</div>
        {cfg && <div className="d-stars"><Estrelas n={cfg.estrelas} tam={16} /></div>}
        {it && <div className="d-art"><Cartao id={it.item} estrelas={cfg!.estrelas} /></div>}
      </div>
      <div className="d-body">
        {it && p && (
          <>
            <div className="sub"><span>{p.nome}</span><b>{p.txt}</b></div>
            {setCfg && (setCfg.bonus2 || setCfg.bonus4) && (
              <div className="sub"><span>Set {setCfg.nome}</span><b>{pecasSet}/4</b></div>
            )}
          </>
        )}
        <div className="small">NA BOLSA · {opcoes.length}</div>
        <div className="troca">
          {vis.length === 0 && <div className="vazio-l">Nada para este espaço.</div>}
          {vis.map(({ i, cfg: c, trava, poder }) => (
            <div key={i.uid} className={`trow${trava ? ' trav' : ''}`}>
              <Cartao id={i.item} estrelas={c.estrelas} mini />
              <div className="tt">
                <div className="nm">{nomeDe(i.item)}</div>
                <div className="sb">{principalDe(i).nome} {principalDe(i).txt} · Poder <Dif v={poder - base} /></div>
              </div>
              <button
                className="btn prim sm"
                disabled={!!trava || ocupado}
                onClick={() => pedir({ acao: 'equipar', uid: i.uid, slot: slotsDoTipo(tipo).length > 1 ? slot : undefined })}
              >
                {trava === 'nivel' ? `Nv. ${c.nivel}` : trava === 'classe' ? 'Outra classe' : 'Equipar'}
              </button>
            </div>
          ))}
          {opcoes.length > POR && (
            <div className="paginas">
              <button disabled={pag === 0} onClick={() => setPag(pag - 1)}>‹</button>
              {pag + 1} / {Math.ceil(opcoes.length / POR)}
              <button disabled={(pag + 1) * POR >= opcoes.length} onClick={() => setPag(pag + 1)}>›</button>
            </div>
          )}
        </div>
        <div className="d-actions">
          {it && <button className="btn ghost" disabled={ocupado} onClick={() => pedir({ acao: 'desequipar', slot })}>Tirar</button>}
        </div>
        {erro && <div className="note erro-linha">{erro}</div>}
      </div>
    </aside>
  );
}
