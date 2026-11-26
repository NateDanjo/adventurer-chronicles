// Diário de jornadas (últimas 24h ou 30 missões). Só LÊ a tabela journal (RLS deixa ver só as próprias).
import { useEffect, useState } from 'react';
import { config, missao as missaoCfg, type EntradaDiario } from '@hero/engine';
import { lerDiario } from '../servidor';
import { useJogo } from '../store';
import { useAgora } from '../ui/tempo';
import { Medal } from '../ui/icones';
import { Moeda, fmtDur, haQuanto, hora, iconeDaMissao, nomeDe, profissaoDe, subDaMissao } from '../ui/comum';

const LIMITE = config.ajustes.missoes.diarioMaxMissoes;
const POR_PAGINA = 10;

export const STATUS = {
  concluida: { cls: 'ok', icone: '✓', selo: 'CONCLUÍDA', risco: 'k1' },
  hp_zerou: { cls: 'fell', icone: '!', selo: 'HP ZEROU', risco: 'k4' },
  fugiu: { cls: 'fled', icone: '↩', selo: 'FUGIU', risco: 'k2' },
} as const;

/** Resumo curto do espólio: "+14 [moeda] · 25 XP · Essência ×2". */
export function Espolio({ e }: { e: EntradaDiario }) {
  if (e.status === 'fugiu' || !e.resultado) return <>Fugiu · sem espólio</>;
  const r = e.resultado;
  return (
    <>
      {e.status === 'hp_zerou' && <span style={{ color: '#E8907E' }}>Caiu · </span>}
      {r.ouro > 0 && <>+{r.ouro}<Moeda h={14} /> · </>}
      <b style={{ color: '#FFD45E' }}>{r.xp}</b> XP
      {r.espolio.map((x) => ` · ${nomeDe(x.item).split(' ')[0]} ×${x.qtd}`).join('')}
    </>
  );
}


export default function Diario() {
  const { diarioAberto, setDiario, heroi } = useJogo();
  const agora = useAgora(30_000);
  const [linhas, setLinhas] = useState<EntradaDiario[] | null>(null);
  const [sel, setSel] = useState(0);
  const [pagina, setPagina] = useState(0);

  useEffect(() => {
    if (!diarioAberto || !heroi) return;
    setLinhas(null); setSel(0); setPagina(0);
    lerDiario(heroi.id, LIMITE).then(setLinhas);
  }, [diarioAberto, heroi?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!diarioAberto) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setDiario(false);
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [diarioAberto, setDiario]);

  if (!diarioAberto) return null;
  const lista = linhas ?? [];
  const paginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  const visiveis = lista.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA);
  const e = lista[sel];

  return (
    <div className="veil" onClick={(ev) => ev.target === ev.currentTarget && setDiario(false)}>
      <div className="modal histm" role="dialog" aria-label="Diário de jornadas">
        <div className="m-head">
          <Medal k="pergaminho" tam="lg" />
          <div className="info"><div className="kicker">DIÁRIO DE JORNADAS</div><div className="nm">Últimas 24h</div></div>
          <button className="xbtn" aria-label="Fechar" onClick={() => setDiario(false)}>×</button>
        </div>
        <div className="hm-body">
          <div className="hm-list">
            {linhas === null && <div className="empty-l">…</div>}
            {linhas !== null && lista.length === 0 && <div className="empty-l">Nenhuma jornada.</div>}
            {visiveis.map((x, i) => {
              const idx = pagina * POR_PAGINA + i;
              const s = STATUS[x.status];
              return (
                <button key={x.uid} className={`hrow${idx === sel ? ' sel' : ''}`} onClick={() => setSel(idx)}>
                  <span className={`res ${s.cls}`}>{s.icone}</span>
                  <div className="t"><div className="nm">{missaoCfg(x.missao).nome}</div><div className="sb"><Espolio e={x} /></div></div>
                  <span className="when">{haQuanto(x.terminadaEm, agora)}</span>
                </button>
              );
            })}
            {paginas > 1 && (
              <div className="paginas">
                <button disabled={pagina === 0} onClick={() => setPagina(pagina - 1)}>‹</button>
                {pagina + 1} / {paginas}
                <button disabled={pagina >= paginas - 1} onClick={() => setPagina(pagina + 1)}>›</button>
              </div>
            )}
          </div>
          <div className="hm-rep">{e && <Relatorio e={e} />}</div>
        </div>
      </div>
    </div>
  );
}

function Relatorio({ e }: { e: EntradaDiario }) {
  const m = missaoCfg(e.missao);
  const s = STATUS[e.status];
  const r = e.resultado;
  const perdido = r ? [...r.perdido, ...r.perdidoBolsaCheia] : [];
  return (
    <>
      <div className="rep-h">
        <Medal k={iconeDaMissao(m)} tam="lg" />
        <div className="t"><div className="nm">{m.nome}</div><div className="sb">{hora(e.terminadaEm)} · {fmtDur(m.duracaoMin)} · {subDaMissao(m)}</div></div>
        <span className={`risk ${s.risco}`}>{s.selo}</span>
      </div>
      {e.status === 'hp_zerou' && <div className="fellwarn"><span>⚠</span><span>Voltou ferido · <b>50% do espólio</b></span></div>}
      {e.status === 'fugiu' && <div className="fellwarn"><span>↩</span><span>Fugiu · sem espólio</span></div>}
      <div className="rep-cols">
        <div>
          <div className="small">GANHOS</div>
          <div className="sub"><span>{m.tipo === 'coleta' ? `XP de ${profissaoDe(m)}` : 'XP'}</span><b>{r ? <><b style={{ color: '#FFD45E', fontWeight: 800 }}>{r.xp}</b> XP</> : '—'}</b></div>
          <div className="sub"><span>Ouro</span><b>{r?.ouro ? <>+{r.ouro}<Moeda /></> : '—'}</b></div>
          {r && r.nivelDepois > r.nivelAntes && <div className="sub"><span>Nível</span><b className="ok">Nv. {r.nivelAntes} → Nv. {r.nivelDepois}</b></div>}
          <div className="loot">
            {r?.espolio.length ? r.espolio.map((x) => <span key={x.item} className="lchip"><i className="sparkle" />{nomeDe(x.item)} <b>×{x.qtd}</b></span>) : <span className="lchip">Nenhum item</span>}
          </div>
        </div>
        <div>
          <div className="small">CUSTOS</div>
          <div className="sub"><span>HP perdido</span><b className={r?.danoRecebido ? 'no' : ''}>{r?.danoRecebido ? `−${Math.round(r.danoRecebido)}` : '—'}</b></div>
          <div className="sub"><span>Energia</span><b>−{m.energia}</b></div>
          <div className="sub"><span>Poções</span><b>{r?.pocoesUsadas || '—'}</b></div>
          <div className="sub"><span>Ficou para trás</span><b className={perdido.length ? 'no' : ''}>{perdido.length ? perdido.map((x) => `${nomeDe(x.item).split(' ')[0]} ×${x.qtd}`).join(', ') : '—'}</b></div>
        </div>
      </div>
    </>
  );
}
