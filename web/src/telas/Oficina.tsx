// Oficina (mockup Oficina v1.1). Craft com timer numa fila própria, que roda junto com as missões.
// A tela só mostra e pede; quem confere materiais, ouro e nível é o servidor (travaDoCraft é a mesma regra).
import { useState } from 'react';
import {
  config, item as itemCfg, receitasDoOficio, empilha, ehEquipamento, ehFerramenta, ouroDoPedido, maximoPossivel,
  travaDoCraft, xpDoOficio, slotAlvo, type OficioId, type QuemFaz, type ReceitaCfg, type EstadoHeroi,
} from '@hero/engine';
import { useJogo } from '../store';
import { useHeroiAgora } from '../ui/tempo';
import { Ic, Medal } from '../ui/icones';
import { arteDe } from '../ui/artes';
import { Ampulheta, Moeda, Tip, fmtRelogio, nomeDe, num } from '../ui/comum';
import { Estrelas, NOME_SLOT, principalDe, Dif } from '../ui/itens';
import './oficina.css';

const O = config.oficina;
const POR = 8;
const OFICIO = Object.fromEntries(O.oficios.map((o) => [o.id, o])) as Record<OficioId, (typeof O.oficios)[number]>;
const NOME_CLASSE: Record<string, string> = { paladino: 'Paladino', ladino: 'Ladino', arqueiro: 'Arqueiro', mago: 'Mago' };

const fmtMin = (m: number) => (m >= 60 ? (m % 60 ? `${Math.floor(m / 60)}h ${m % 60}min` : `${m / 60}h`) : `${m} min`);

// ---------- o que é cada coisa ----------
type Tipo = 'equip' | 'con' | 'mat' | 'drp';
function tipoDe(id: string): Tipo {
  if (ehEquipamento(id)) return 'equip';
  if (ehFerramenta(id) || config.consumiveis.some((c) => c.id === id)) return 'con';
  return config.materiais.find((m) => m.id === id)?.tipo === 'drop' ? 'drp' : 'mat';
}

const GLIFO: Record<string, string> = {
  picareta: 'picareta', machado: 'machado', foice: 'foice', 'vara-de-pesca': 'peixe', 'couro-curtido': 'couro',
  'tora-de-carvalho': 'tora', 'peixe-do-lago': 'peixe', 'pele-de-lobo': 'pele', 'essencia-de-slime': 'gota', 'erva-curativa': 'folha',
};
function glifoDe(id: string) {
  if (GLIFO[id]) return GLIFO[id];
  const eq = config.itens.find((i) => i.id === id);
  if (eq?.slot === 'anel') return 'anel';
  if (eq?.slot === 'arma') return ({ ladino: 'adaga', arqueiro: 'arco', mago: 'cajado' } as Record<string, string>)[eq.classe] ?? 'espada';
  return 'frasco';
}

function Tile({ id }: { id: string }) {
  const t = tipoDe(id);
  const cls = t === 'equip' ? `r${itemCfg(id).estrelas}` : t;
  const arte = arteDe(id);
  return <span className={`tile ${cls}`}>{arte ? <img src={arte} alt="" /> : <Ic k={glifoDe(id)} />}</span>;
}
export { Tile as TileOficina };

const PROF: Record<string, string> = { minerador: 'Mineração', botanista: 'Botânica', lenhador: 'Madeira', pescador: 'Pesca' };
function efeitoDe(id: string): string {
  const c = config.consumiveis.find((x) => x.id === id);
  const ef = c?.efeito as { hp?: number; mp?: number; energia?: number } | undefined;
  if (ef?.hp) return `+${ef.hp} HP`;
  if (ef?.mp) return `+${ef.mp} MP`;
  if (ef?.energia) return `+${ef.energia} energia`;
  const f = config.ferramentas.find((x) => x.id === id);
  if (f) return `Libera ${PROF[f.libera] ?? f.libera}`;
  return 'Material';
}

/** Valor do status principal do item equipado no slot onde o novo entraria (0 = vazio). */
function comparacao(h: EstadoHeroi, itemId: string) {
  const novo = principalDe({ item: itemId });
  const slot = slotAlvo(h, itemId);
  const atual = h.itens.find((i) => i.slot === slot);
  return { novo, atual: atual ? principalDe(atual).valor : 0 };
}

export default function Oficina() {
  const { heroi, agora } = useHeroiAgora();
  const { pedir, ocupado, erro } = useJogo();
  const [oficio, setOficio] = useState<OficioId>('ferreiro');
  const [cat, setCat] = useState('Todas');
  const [pag, setPag] = useState(0);
  const [selId, setSel] = useState<string | null>(null);
  const [modo, setModo] = useState<QuemFaz | null>(null);
  const [qtd, setQtd] = useState(1);
  const [pop, setPop] = useState(false);
  if (!heroi) return null;

  const h = heroi;
  const nivelOf = (o: OficioId) => h.oficios?.[o] ?? { nivel: 1, xp: 0 };
  const ofi = OFICIO[oficio];
  const nv = nivelOf(oficio);
  const maxNv = nv.nivel >= O.nivelMaximo;
  const lista = receitasDoOficio(oficio).filter((r) => cat === 'Todas' || r.categoria === cat);
  const paginas = Math.max(1, Math.ceil(lista.length / POR));
  const p = Math.min(pag, paginas - 1);
  const r: ReceitaCfg = lista.find((x) => x.id === selId) ?? lista[0];

  const podeVoce = (x: ReceitaCfg) => nivelOf(x.oficio).nivel >= x.nivel;
  const podeMestre = (x: ReceitaCfg) => h.receitas?.includes(x.id) ?? false;

  const trocarOficio = (o: OficioId) => { setOficio(o); setCat('Todas'); setPag(0); setSel(null); setModo(null); setQtd(1); setPop(false); };
  const escolher = (id: string) => { setSel(id); setModo(null); setQtd(1); };

  // ---------- detalhe ----------
  const voce = podeVoce(r), mestre = podeMestre(r);
  const quem: QuemFaz = modo === 'mestre' && mestre ? 'mestre' : modo === 'voce' && voce ? 'voce' : voce ? 'voce' : mestre ? 'mestre' : 'voce';
  const pilha = empilha(r);
  const maxQ = Math.max(1, maximoPossivel(r, h.materiais, h.ouro, quem));
  const n = Math.min(qtd, pilha ? Math.max(1, maxQ) : 1);
  const ouroTotal = ouroDoPedido(r, n, quem);
  const trava = !voce && !mestre ? 'fechada' : travaDoCraft(h, r, n, quem);
  const tipo = tipoDe(r.resultado);
  const eq = tipo === 'equip' ? itemCfg(r.resultado) : null;
  const naFila = h.oficina?.length ?? 0;
  const ROTULO: Record<string, string> = {
    fechada: `${ofi.nome} Nv. ${r.nivel} ou receita`,
    sem_material: 'Falta material', sem_ouro: 'Falta ouro', fila_oficina_cheia: 'Fila cheia',
    ja_tem: 'Já tem', bolsa_cheia: 'Bolsa cheia', nivel_oficio: `${ofi.nome} Nv. ${r.nivel}`, sem_receita: 'Sem receita',
  };

  return (
    <main className="ofc" onClick={() => pop && setPop(false)}>
      <section className="panel book obook">
        <div className="gtabs">
          <button type="button" className={`clsb${pop ? ' open' : ''}`} onClick={(e) => { e.stopPropagation(); setPop(!pop); }}>
            <Medal k={ofi.icone} tam="sm" />
            <span className="t"><span className="k">OFÍCIO</span><b>{ofi.nome} · Nv. {nv.nivel}</b></span>
            <span className="car">▾</span>
          </button>
          <div className="olv">
            {maxNv ? <small>Nível máximo</small> : (
              <>
                <span className="bar xp"><i style={{ width: `${Math.min(100, (nv.xp / xpDoOficio(nv.nivel)) * 100)}%` }} /></span>
                <small>{num(nv.xp)} / {num(xpDoOficio(nv.nivel))} <b>XP</b></small>
              </>
            )}
            <Tip>Sobe criando itens. O nível do ofício libera receitas.<br />Sem o nível, o <b>Mestre</b> faz se você tiver a receita.</Tip>
          </div>
          {ofi.categorias.length > 0 && (
            <div className="chips">
              {['Todas', ...ofi.categorias].map((c) => (
                <button key={c} type="button" className={`chipb${c === cat ? ' on' : ''}`} onClick={() => { setCat(c); setPag(0); setSel(null); }}>{c}</button>
              ))}
            </div>
          )}
          <div className={`clspop ofpop${pop ? ' on' : ''}`} onClick={(e) => e.stopPropagation()}>
            <div className="small" style={{ margin: '0 0 10px' }}>MUDAR OFÍCIO</div>
            <div className="clsgrid">
              {O.oficios.map((o) => {
                const x = nivelOf(o.id);
                const ocupado = (h.oficina ?? []).some((c) => config.oficina.receitas.find((rr) => rr.id === c.receita)?.oficio === o.id);
                return (
                  <button key={o.id} type="button" className={`clsc${o.id === oficio ? ' sel' : ''}`} onClick={() => trocarOficio(o.id)}>
                    <Medal k={o.icone} />
                    <span className="t">
                      <b>{o.nome}{ocupado && <span className="busy" title="Na fila" />}</b>
                      <small>Nv. {x.nivel}{x.nivel < O.nivelMaximo ? ` · ${x.xp}/${xpDoOficio(x.nivel)} XP` : ''}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="olist">
          <div className="ohead"><span /><span>Item</span><span>Equipar</span><span>Materiais</span><span>Tempo</span><span style={{ textAlign: 'right' }}>Quem faz</span></div>
          {lista.slice(p * POR, (p + 1) * POR).map((x) => {
            const vc = podeVoce(x), ms = podeMestre(x), aberta = vc || ms;
            const ie = ehEquipamento(x.resultado) ? itemCfg(x.resultado) : null;
            const sub = ie ? (() => { const pr = principalDe({ item: x.resultado }); return `${NOME_SLOT[ie.slot]} · ${pr.nome} ${pr.txt}`; })() : efeitoDe(x.resultado);
            return (
              <div key={x.id} className={`orow${x.id === r.id ? ' sel' : ''}${aberta ? '' : ' lock'}`} onClick={() => escolher(x.id)}>
                <Tile id={x.resultado} />
                <div style={{ minWidth: 0 }}><div className="nm">{nomeDe(x.resultado)}{x.qtd > 1 ? ` ×${x.qtd}` : ''}</div><div className="ef">{sub}</div></div>
                {ie ? <span className={`ilv${h.nivel < ie.nivel ? ' no' : ''}`}>Nv. {ie.nivel}</span> : <span className="ilv">—</span>}
                <div className="mats">
                  {Object.entries(x.materiais).map(([m, q]) => (
                    <span key={m} className={`mat${(h.materiais[m] ?? 0) < q ? ' no' : ''}`} title={nomeDe(m)}><Tile id={m} />{q}</span>
                  ))}
                  {x.ouro > 0 && <span className="mat"><Moeda h={18} />{x.ouro}</span>}
                </div>
                <span className="tm"><Ampulheta />{fmtMin(x.minutos)}</span>
                <div className="who2">
                  {aberta ? (
                    <>{vc && <span className="bdg you">VOCÊ</span>}{ms && <span className="bdg mst">MESTRE</span>}</>
                  ) : (
                    <span className="needo"><Ic k="cadeado" className="ic lk" />{OFICIO[x.oficio].nome} Nv. {x.nivel}</span>
                  )}
                </div>
              </div>
            );
          })}
          <div className="pager">
            {paginas > 1 && (
              <>
                <button type="button" disabled={p === 0} onClick={() => setPag(p - 1)}>‹</button>
                {p + 1} / {paginas}
                <button type="button" disabled={p >= paginas - 1} onClick={() => setPag(p + 1)}>›</button>
              </>
            )}
          </div>
        </div>

        <div className="oq">
          <div className="sgl">FILA DA OFICINA · {naFila}/{O.fila.espacos} <Tip>Roda junto com as missões. Cancelar devolve tudo.</Tip></div>
          <div className="qslots">
            {(h.oficina ?? []).map((c, i) => {
              const rc = config.oficina.receitas.find((x) => x.id === c.receita)!;
              const rodando = i === 0 && c.terminaEm !== null && c.iniciadaEm !== null;
              const pct = rodando ? Math.min(100, ((agora - c.iniciadaEm!) / (c.terminaEm! - c.iniciadaEm!)) * 100) : 0;
              return (
                <div key={c.uid} className={`qs${rodando ? '' : ' wait'}`}>
                  <Tile id={rc.resultado} />
                  <div className="t">
                    <div className="nm">{nomeDe(rc.resultado)}{c.qtd > 1 ? ` ×${c.qtd}` : ''}</div>
                    <span className="bar"><i style={{ width: `${pct}%` }} /></span>
                    <div className="tl"><span>{c.quem === 'mestre' ? 'Mestre' : 'Você'}</span><b>{rodando ? fmtRelogio(c.terminaEm! - agora) : fmtMin(rc.minutos * c.qtd)}</b></div>
                  </div>
                  <button type="button" className="x" title="Cancelar" disabled={ocupado} onClick={() => pedir({ acao: 'cancelar_craft', uid: c.uid })}>×</button>
                </div>
              );
            })}
            {Array.from({ length: Math.max(0, O.fila.espacos - naFila) }, (_, i) => <div key={`l${i}`} className="qs free">Livre</div>)}
            <div className="qs lk"><Ic k="cadeado" className="ic lk" />Passe do Viajante</div>
          </div>
        </div>
      </section>

      <aside className="odetail">
        <div className={`d-top ${eq ? `r${eq.estrelas}` : tipo}`}>
          <div className="d-name">{nomeDe(r.resultado)}</div>
          {eq ? (
            <>
              <div className="d-type">{NOME_SLOT[eq.slot]} · Nv. {eq.nivel}</div>
              <div className="d-lab">{principalDe({ item: r.resultado }).nome}</div>
              <div className="bigv">{principalDe({ item: r.resultado }).txt}</div>
              <div className="d-stars"><Estrelas n={eq.estrelas} tam={15} /></div>
            </>
          ) : (
            <>
              <div className="d-type">{tipo === 'con' ? (ehFerramenta(r.resultado) ? 'Ferramenta' : 'Consumível') : 'Material'}</div>
              <div className="bigv">{efeitoDe(r.resultado)}</div>
              {!ehFerramenta(r.resultado) && <div className="own">Na bolsa {num(h.materiais[r.resultado] ?? 0)}</div>}
            </>
          )}
          <div className="art2">{arteDe(r.resultado) ? <img src={arteDe(r.resultado)!} alt="" /> : <Ic k={glifoDe(r.resultado)} />}</div>
        </div>

        <div className="d-body">
          <div className="small">QUEM FAZ</div>
          <div className="whoseg">
            <button type="button" className={`wsb${quem === 'voce' ? ' on' : ''}`} disabled={!voce} onClick={() => setModo('voce')}>
              <Medal k="voce" />
              <span className="t"><b>Você</b><small>{voce ? <>+{r.xp * n} <b style={{ fontSize: 14 }}>XP</b> {ofi.nome}</> : `${ofi.nome} Nv. ${r.nivel}`}</small></span>
            </button>
            <button type="button" className={`wsb${quem === 'mestre' ? ' on' : ''}`} disabled={!mestre} onClick={() => setModo('mestre')}>
              <Medal k="mestre" />
              <span className="t"><b>Mestre</b><small>{mestre ? <>Taxa {r.taxaMestre}<Moeda h={14} /></> : 'Sem receita'}</small></span>
            </button>
          </div>

          <div className="small">MATERIAIS</div>
          {Object.entries(r.materiais).map(([m, q]) => {
            const tem = h.materiais[m] ?? 0, ok = tem >= q * n;
            return (
              <div key={m} className="omat">
                <Tile id={m} /><span className="k">{nomeDe(m)}</span><span className="q">{q * n}</span>
                <span className={`hv${ok ? '' : ' no'}`}>{ok ? '✓ ' : ''}{num(tem)}</span>
              </div>
            );
          })}
          {ouroTotal > 0 && (
            <div className="omat">
              <span className="tile ouro"><Moeda h={26} /></span>
              <span className="k">Ouro{quem === 'mestre' ? ` · taxa ${r.taxaMestre * n}` : ''}</span>
              <span className="q">{num(ouroTotal)}</span>
              <span className={`hv${h.ouro >= ouroTotal ? '' : ' no'}`}>{num(h.ouro)}</span>
            </div>
          )}

          {pilha && (
            <div className="oqty">
              <span className="l">Quantidade</span>
              <div className="step">
                <button type="button" disabled={n <= 1} onClick={() => setQtd(n - 1)}>−</button>
                <b>{n}</b>
                <button type="button" disabled={n >= maxQ} onClick={() => setQtd(n + 1)}>+</button>
                <button type="button" className="mx" onClick={() => setQtd(maxQ)}>Máx</button>
              </div>
            </div>
          )}

          <div className="sub" style={{ marginTop: 4 }}><span>Tempo</span><b style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Ampulheta />{fmtMin(r.minutos * n)}</b></div>

          {eq && (
            <>
              <div className="small">AO EQUIPAR</div>
              {eq.classe !== 'todas' && eq.classe !== h.classe ? (
                <div className="sub"><span>Classe</span><b className="no">Só {NOME_CLASSE[eq.classe]}</b></div>
              ) : (() => {
                const cmp = comparacao(h, r.resultado);
                const pct = cmp.novo.txt.endsWith('%');
                return <div className="sub"><span>{cmp.novo.nome}</span><b>{cmp.atual}{pct ? '%' : ''} → {cmp.novo.txt} <Dif v={cmp.novo.valor - cmp.atual} pct={pct} /></b></div>;
              })()}
              {h.nivel < eq.nivel && <div className="sub"><span>Equipar</span><b className="no">Nv. {eq.nivel}</b></div>}
            </>
          )}

          <div className="d-actions">
            {trava ? (
              <button type="button" className="btn" disabled>{ROTULO[trava] ?? 'Indisponível'}</button>
            ) : (
              <button
                type="button"
                className="btn prim"
                disabled={ocupado}
                onClick={() => pedir({ acao: 'criar_item', receita: r.id, qtd: n, quem }).then((ok) => ok && setQtd(1))}
              >
                {naFila ? 'Pôr na fila' : 'Criar'} · {fmtMin(r.minutos * n)}
              </button>
            )}
            {erro && <div className="note erro-linha">{erro}</div>}
          </div>
        </div>
      </aside>
    </main>
  );
}
