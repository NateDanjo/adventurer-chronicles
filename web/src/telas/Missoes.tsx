// Tela de Missões (Missões v2): tela 1 com os 4 tipos, tela 2 com quadro + detalhe.
import { useMemo, useState, type ReactNode } from 'react';
import {
  config, travaDaMissao, previsaoMissao, espacosDaFila, type EstadoHeroi, type MissaoCfg,
} from '@hero/engine';
import { useJogo } from '../store';
import { useHeroiAgora } from '../ui/tempo';
import { IMG, Ic, Medal, mascara } from '../ui/icones';
import {
  Ampulheta, Caveiras, Energia, Moeda, TIPOS, faixa, fmtDur, iconeDaMissao, nomeDe, num, profissaoDe, subDaMissao,
  type TipoMissao,
} from '../ui/comum';
import FaixaHeroi from '../components/FaixaHeroi';
import './missoes.css';

const POR_PAGINA = 10;
const CHAVE_HUB = 'hc-mis-hub';
const RISCO = ['NENHUM', 'BAIXO', 'ALTO', 'PODE CAIR', 'CAI'];

function lerHub() {
  try { const v = localStorage.getItem(CHAVE_HUB); return v === null ? true : v === '1'; } catch { return true; }
}

/** Requisito de nível/ferramenta/"só uma vez" (energia é tratada à parte). */
function requisito(m: MissaoCfg, h: EstadoHeroi) {
  const ferramentas = config.ferramentas.filter((f) => (h.materiais[f.id] ?? 0) > 0).map((f) => f.id);
  const trava = travaDaMissao(m, { nivel: h.nivel, energia: Infinity, ferramentas, missoesFeitas: h.missoesFeitas });
  if (trava === 'nivel') return { ok: false, txt: `Requer Nv. ${m.requisito!.nivel}` };
  if (trava === 'ferramenta') return { ok: false, txt: `Requer ${nomeDe(m.requisito!.ferramenta!)}` };
  if (trava === 'ja_feita') return { ok: false, txt: 'Já feita' };
  const txt = m.requisito?.nivel ? `Nv. ${m.requisito.nivel}` : m.requisito?.ferramenta ? nomeDe(m.requisito.ferramenta) : 'Nenhum';
  return { ok: true, txt };
}

/** Drops da missão; peças do mesmo set viram uma linha só. */
function dropsDe(m: MissaoCfg) {
  const linhas: { nome: string; qtd: [number, number]; chance: number; vezes: number }[] = [];
  for (const d of config.drops[m.id] ?? []) {
    const set = config.itens.find((i) => i.id === d.item)?.set;
    const nome = set ? `Peça do ${config.sets.find((s) => s.id === set)?.nome}` : nomeDe(d.item);
    const igual = linhas.find((l) => l.nome === nome && l.chance === d.chance);
    if (igual) igual.vezes++;
    else linhas.push({ nome, qtd: d.qtd, chance: d.chance, vezes: 1 });
  }
  return linhas;
}

const pct = (c: number) => `${Math.round(c * 1000) / 10}%`;
const ehVisivel = (m: MissaoCfg, h: EstadoHeroi) => !(m.soUmaVez && h.missoesFeitas.includes(m.id));

export default function Missoes() {
  const { heroi, l } = useHeroiAgora();
  const { setDiario } = useJogo();
  const [hubSempre, setHubSempre] = useState(lerHub);
  const [vista, setVista] = useState<'hub' | 'quadro'>(() => (lerHub() ? 'hub' : 'quadro'));
  const [guia, setGuia] = useState<TipoMissao | 'todas'>('todas');
  const [verTravadas, setVerTravadas] = useState(true);
  const [selId, setSelId] = useState<string | null>(null);
  const [pagina, setPagina] = useState(0);

  if (!heroi || !l) return null;

  const trocarHub = () => {
    const v = !hubSempre;
    setHubSempre(v);
    try { localStorage.setItem(CHAVE_HUB, v ? '1' : '0'); } catch { /* sem storage */ }
  };
  const abrirQuadro = (t: TipoMissao | 'todas') => { setGuia(t); setPagina(0); setSelId(null); setVista('quadro'); };

  return (
    <>
      <div className="mis-head">
        <FaixaHeroi />
        <div className="rule" />
        <div className="phr">
          <button className="diario" onClick={() => setDiario(true)}><Medal k="pergaminho" />Diário</button>
          <div className="ptitle"><div className="kicker">QUADRO DE MISSÕES</div><div className="pt">Missões</div></div>
        </div>
      </div>
      {vista === 'hub' ? (
        <Hub heroi={heroi} hubSempre={hubSempre} trocarHub={trocarHub} abrir={abrirQuadro} />
      ) : (
        <Quadro
          heroi={heroi} energia={l.energia} poder={l.status.poder} hp={l.hp} hpMax={l.status.hpMax} hpPerdido={l.status.hpPerdido}
          guia={guia} setGuia={(g) => { setGuia(g); setPagina(0); }}
          verTravadas={verTravadas} setVerTravadas={setVerTravadas}
          selId={selId} setSelId={setSelId} pagina={pagina} setPagina={setPagina}
          voltar={() => setVista('hub')}
        />
      )}
    </>
  );
}

// ---------------- tela 1: tipos ----------------
function Hub({ heroi, hubSempre, trocarHub, abrir }: {
  heroi: EstadoHeroi; hubSempre: boolean; trocarHub: () => void; abrir: (t: TipoMissao | 'todas') => void;
}) {
  const rodando = heroi.fila.find((f) => f.status === 'andamento');
  return (
    <main className="mis-main">
      <section className="panel hubp">
        <div className="hubgrid">
          {(Object.keys(TIPOS) as TipoMissao[]).map((t) => {
            const lista = config.missoes.filter((m) => m.tipo === t && ehVisivel(m, heroi));
            const abertas = lista.filter((m) => requisito(m, heroi).ok);
            const durs = lista.map((m) => m.duracaoMin), ens = lista.map((m) => m.energia);
            const pmax = Math.max(0, ...lista.map((m) => m.perigo));
            const drops = [...new Set(lista.flatMap((m) => dropsDe(m).map((d) => d.nome)))].slice(0, 3);
            const run = rodando && config.missoes.find((m) => m.id === rodando.missao)?.tipo === t;
            const niveis = lista.map((m) => m.requisito?.nivel ?? 1);
            let need: ReactNode;
            if (!lista.length) need = <span className="no">Em breve</span>;
            else if (t === 'coleta') need = <>{lista.map((m, i) => {
              const f = m.requisito?.ferramenta ?? '';
              return <span key={m.id} className={(heroi.materiais[f] ?? 0) > 0 ? 'ok' : 'no'}>{i ? ' · ' : ''}{nomeDe(f)}</span>;
            })}</>;
            else if (t === 'cacada') need = <>Nv. {Math.min(...niveis)} a Nv. {Math.max(...niveis)} · você <b style={{ color: '#F4E4BC' }}>Nv. {heroi.nivel}</b></>;
            else need = <span className="ok">Sem requisito</span>;
            return (
              <button key={t} className={`hcard${abertas.length ? '' : ' dim'}`} onClick={() => lista.length && abrir(t)}>
                <div className={`ht t-${t}`}>
                  <div className="hn">{TIPOS[t].nome}</div>
                  <div className="hs">{TIPOS[t].desc}</div>
                  {run && <span className="hrun">EM ANDAMENTO</span>}
                  <img className="scroll" src={IMG.missao(t)} alt="" />
                </div>
                <div className="hb">
                  <div className="sub"><span>Liberadas</span><b className={abertas.length ? '' : 'no'}>{abertas.length} de {lista.length}</b></div>
                  <div className="sub"><span>Tempo</span><b><Ampulheta />{lista.length ? (Math.min(...durs) === Math.max(...durs) ? fmtDur(durs[0]) : `${fmtDur(Math.min(...durs))} – ${fmtDur(Math.max(...durs))}`) : '—'}</b></div>
                  <div className="sub"><span>Perigo</span><b>{pmax ? <Caveiras p={pmax} /> : 'Nenhum'}</b></div>
                  <div className="sub"><span>Energia</span><b>{lista.length ? faixa(Math.min(...ens), Math.max(...ens)) : '—'}<Energia /></b></div>
                  <div className="chips">
                    {lista.some((m) => m.ouro[1]) && <span className="lchip"><b>Ouro</b></span>}
                    {lista.length > 0 && <span className="lchip"><b>{t === 'coleta' ? 'XP de profissão' : 'XP'}</b></span>}
                    {drops.map((d) => <span key={d} className="lchip"><i className="sparkle" />{d}</span>)}
                  </div>
                  <div className="need">{need}</div>
                  <span className={`btn${abertas.length ? ' prim' : ''}`}>{abertas.length ? 'Entrar' : lista.length ? 'Ver missões' : 'Em breve'}</span>
                </div>
              </button>
            );
          })}
        </div>
        <div className="hubfoot">
          <span className="msg">Área 1 · Cidade 1</span>
          <button className="chk" onClick={trocarHub}><span className="box">{hubSempre ? '✓' : ''}</span>Abrir sempre nesta tela</button>
          <button className="btn prim sm" onClick={() => abrir('todas')}>Ver todas as missões</button>
        </div>
      </section>
    </main>
  );
}

// ---------------- tela 2: quadro ----------------
interface QuadroProps {
  heroi: EstadoHeroi; energia: number; poder: number; hp: number; hpMax: number; hpPerdido: number;
  guia: TipoMissao | 'todas'; setGuia: (g: TipoMissao | 'todas') => void;
  verTravadas: boolean; setVerTravadas: (v: boolean) => void;
  selId: string | null; setSelId: (id: string) => void;
  pagina: number; setPagina: (p: number) => void;
  voltar: () => void;
}

const GUIAS: [TipoMissao | 'todas', string, string][] = [
  ['todas', 'Todas', 'pergaminho'], ['cidade', 'Cidade', 'casa'], ['cacada', 'Caçada', 'espada'],
  ['coleta', 'Coleta', 'picareta'], ['masmorra', 'Masmorra', 'caveira'],
];

function Quadro(p: QuadroProps) {
  const { heroi } = p;
  const visiveis = useMemo(
    () => config.missoes.filter((m) => ehVisivel(m, heroi) && (p.verTravadas || requisito(m, heroi).ok)),
    [heroi, p.verTravadas],
  );
  const daGuia = (g: TipoMissao | 'todas') => visiveis.filter((m) => g === 'todas' || m.tipo === g);
  const lista = daGuia(p.guia);
  const paginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  const pag = Math.min(p.pagina, paginas - 1);
  const linhas = lista.slice(pag * POR_PAGINA, (pag + 1) * POR_PAGINA);
  const sel = lista.find((m) => m.id === p.selId) ?? linhas[0];
  const rodando = heroi.fila.find((f) => f.status === 'andamento');
  const naFila = heroi.fila.filter((f) => f.status === 'fila');

  return (
    <main className="mis-main board-v">
      <section className="panel board">
        <div className="gtabs">
          {GUIAS.map(([k, n, ic]) => (
            <button key={k} className={`gtab${p.guia === k ? ' on' : ''}`} onClick={() => p.setGuia(k)}>
              <Ic k={ic} />{n} <i className="n">{daGuia(k).length}</i>
            </button>
          ))}
        </div>
        <div className="btool">
          <span className="l">
            <button className="back" onClick={p.voltar}>‹ Tipos de missão</button>
            <span className="area"><Medal k="mapa" tam="xs" /><b>ÁREA 1 · CIDADE 1</b></span>
          </span>
          <button className="chk" onClick={() => p.setVerTravadas(!p.verTravadas)}>
            <span className="box">{p.verTravadas ? '✓' : ''}</span>Mostrar travadas
          </button>
        </div>
        <div className="mlist">
          <div className="mhead"><span /><span>MISSÃO</span><span>TEMPO</span><span>PERIGO</span><span>ENERGIA</span><span>RECOMPENSA</span></div>
          {linhas.length === 0 && <div className="empty-l">Nenhuma missão aqui.</div>}
          {linhas.map((m) => {
            const r = requisito(m, heroi);
            const run = rodando?.missao === m.id, inQ = naFila.some((f) => f.missao === m.id);
            const primeiroDrop = dropsDe(m)[0];
            return (
              <button key={m.id} className={`mrow${m.id === sel?.id ? ' sel' : ''}${r.ok ? '' : ' locked'}${run ? ' run' : ''}`} onClick={() => p.setSelId(m.id)}>
                <Medal k={iconeDaMissao(m)} />
                <div style={{ minWidth: 0 }}>
                  <div className="nm">{m.nome}</div>
                  <div className="sb">
                    {run ? <span className="tagrun">EM ANDAMENTO</span> : inQ ? <span className="tagq">NA FILA</span> : null}
                    {r.ok ? subDaMissao(m) : <span className="rq">{r.txt}</span>}
                  </div>
                </div>
                <span className="dur"><Ampulheta />{fmtDur(m.duracaoMin)}</span>
                <Caveiras p={m.perigo} />
                <span className={`enc${p.energia < m.energia && r.ok ? ' no' : ''}`}>{m.energia}<Energia /></span>
                <span className="rw">
                  {m.ouro[1] ? <>{faixa(m.ouro[0], m.ouro[1])}<Moeda h={16} /></> : primeiroDrop ? <span style={{ fontSize: 15, color: '#CDBB93' }}>{primeiroDrop.nome.split(' ')[0]} ×{faixa(...primeiroDrop.qtd)}</span> : '—'}
                  <small><b>{num(m.xp)}</b> XP</small>
                </span>
              </button>
            );
          })}
          {paginas > 1 && (
            <div className="paginas">
              <button disabled={pag === 0} onClick={() => p.setPagina(pag - 1)}>‹</button>
              {pag + 1} / {paginas}
              <button disabled={pag >= paginas - 1} onClick={() => p.setPagina(pag + 1)}>›</button>
            </div>
          )}
        </div>
      </section>
      {sel ? <Detalhe m={sel} {...p} /> : <aside className="mdetail" />}
    </main>
  );
}

function Detalhe({ m, heroi, energia, poder, hp, hpMax, hpPerdido }: QuadroProps & { m: MissaoCfg }) {
  const { pedir, ocupado, erro } = useJogo();
  const r = requisito(m, heroi);
  const prev = previsaoMissao(m, { poder, hp, hpMax, hpPerdido });
  const rodando = heroi.fila.find((f) => f.status === 'andamento');
  const naFila = heroi.fila.filter((f) => f.status === 'fila');
  const vagas = espacosDaFila(heroi.nivel);
  const livre = !rodando && naFila.length === 0 && !heroi.filaPausada;
  const temEnergia = energia >= m.energia;
  const isRun = rodando?.missao === m.id, inQ = naFila.some((f) => f.missao === m.id);
  const iniciar = () => pedir({ acao: 'iniciar_missao', missao: m.id });

  let botao: ReactNode;
  if (!r.ok) botao = <button className="btn" disabled>{r.txt}</button>;
  else if (isRun) botao = <button className="btn" disabled>Em andamento</button>;
  else if (inQ) botao = <button className="btn" disabled>Na fila</button>;
  else if (!temEnergia) botao = <button className="btn" disabled>Falta energia</button>;
  else if (livre) botao = <button className="btn prim" disabled={ocupado} onClick={iniciar}>Iniciar</button>;
  else if (naFila.length < vagas) botao = <button className="btn prim" disabled={ocupado} onClick={iniciar}>Adicionar à fila</button>;
  else botao = <button className="btn" disabled>Fila cheia ({naFila.length}/{vagas})</button>;

  return (
    <aside className="mdetail">
      <div className={`d-top t-${m.tipo}`}>
        <div className="d-name">{m.nome}</div>
        <div className="d-type">{subDaMissao(m)} · Área 1</div>
        <div className="bigdur"><Ampulheta />{fmtDur(m.duracaoMin)}</div>
        <div className="dskull"><Caveiras p={m.perigo} /><span>{m.perigo ? `Perigo ${m.perigo}` : 'Sem perigo'}</span></div>
        <img className="scroll" src={IMG.missao(m.tipo)} alt="" />
      </div>
      <div className="d-body">
        <div className="small">REQUISITO E CUSTO</div>
        <div className="sub"><span>Requisito</span><b className={r.ok ? 'ok' : 'no'}>{r.ok ? `${r.txt} ✓` : r.txt}</b></div>
        <div className="sub"><span>Energia</span><b className={temEnergia ? '' : 'no'}>{m.energia}<Energia h={18} /><span className="have">tem {Math.floor(energia)}</span></b></div>
        <div className="small">PREVISÃO PARA VOCÊ</div>
        <div className="sub"><span>Perda de HP</span><b>{prev.perda[1] ? faixa(...prev.perda) : '0'}</b></div>
        <div className="sub"><span>Volta com</span><b>{prev.risco === 4 ? '0' : faixa(...prev.voltaCom)} HP <span className={`risk k${prev.risco}`}>{RISCO[prev.risco]}</span></b></div>
        <div className="small">RECOMPENSAS</div>
        <div className="drop"><span className="dn2">{m.tipo === 'coleta' ? `XP de ${profissaoDe(m)}` : 'XP'}</span><b><b style={{ fontWeight: 800 }}>{num(m.xp)}</b> XP</b></div>
        {m.ouro[1] > 0 && <div className="drop"><span className="dn2">Ouro</span><b>{faixa(m.ouro[0], m.ouro[1])}<Moeda /></b></div>}
        {dropsDe(m).slice(0, 3).map((d) => (
          <div key={d.nome} className="drop">
            <span className="dn2"><i className="sparkle" />{d.nome}</span>
            <b>×{faixa(...d.qtd)}<span className="pc2">{d.vezes > 1 ? `${d.vezes} × ` : ''}{pct(d.chance)}</span></b>
          </div>
        ))}
        <div className="d-actions">
          {botao}
          {erro && <div className="note erro-linha">{erro}</div>}
        </div>
      </div>
    </aside>
  );
}
