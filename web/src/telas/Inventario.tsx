// Inventário v1 (enxuto): bolsa em grade fixa 9×4 (equipamentos) + guia de materiais, detalhe à direita.
import { useState } from 'react';
import {
  config, item as itemCfg, precoNpc, slotAlvo, mercadoria, statusDoHeroi, travaDeEquipar, ocupacaoDaBolsa,
  type EstadoHeroi, type ItemNaBolsa,
} from '@hero/engine';
import { useJogo } from '../store';
import { useHeroiAgora } from '../ui/tempo';
import { Moeda, nomeDe, num } from '../ui/comum';
import { Cartao, Dif, Estrelas, NOME_SLOT, poderComTroca, principalDe } from '../ui/itens';
import FaixaHeroi from '../components/FaixaHeroi';

const COLS = 9, LINHAS = 4, CELULAS = COLS * LINHAS;
type Guia = 'equip' | 'mat';
const ordemRaridade = (a: ItemNaBolsa, b: ItemNaBolsa) =>
  itemCfg(b.item).estrelas - itemCfg(a.item).estrelas || b.obtidoEm - a.obtidoEm;

export default function Inventario() {
  const { heroi, agora } = useHeroiAgora();
  const { pedir, ocupado, erro } = useJogo();
  const [guia, setGuia] = useState<Guia>('equip');
  const [sel, setSel] = useState<string | null>(null);
  const [vendendo, setVendendo] = useState(false);
  const [marcados, setMarcados] = useState<string[]>([]);
  if (!heroi) return null;

  const bolsa = heroi.itens.filter((i) => !i.slot).sort(ordemRaridade);
  const mats = Object.entries(heroi.materiais).filter(([, q]) => q > 0);
  const usados = ocupacaoDaBolsa(heroi);
  const recente = agora - 30 * 60_000;

  const total = marcados.reduce((s, uid) => {
    const it = heroi.itens.find((i) => i.uid === uid);
    return it ? s + precoNpc(itemCfg(it.item)) : s;
  }, 0);
  const vender = async () => { if (await pedir({ acao: 'vender_itens', uids: marcados })) { setMarcados([]); setVendendo(false); setSel(null); } };
  const marcar = (uid: string) => setMarcados(marcados.includes(uid) ? marcados.filter((x) => x !== uid) : [...marcados, uid]);

  const itemSel = guia === 'equip' ? bolsa.find((i) => i.uid === sel) ?? null : null;
  const matSel = guia === 'mat' ? mats.find(([id]) => id === sel) ?? null : null;

  return (
    <>
      <div className="mis-head">
        <FaixaHeroi />
        <div className="rule" />
        <div className="ptitle"><div className="kicker">BOLSA DO HERÓI</div><div className="pt">Inventário</div></div>
      </div>
      <main className="tl-main inv-grid">
        <section className="panel inv-bolsa">
          <div className="gtabs">
            <button className={`gtab${guia === 'equip' ? ' on' : ''}`} onClick={() => { setGuia('equip'); setSel(null); }}>Equipamentos</button>
            <button className={`gtab${guia === 'mat' ? ' on' : ''}`} onClick={() => { setGuia('mat'); setSel(null); setVendendo(false); }}>Materiais</button>
            <div className="esp">
              {guia === 'equip' ? (
                <>
                  <span>Espaço</span>
                  <span className="bar esp-bar"><i style={{ width: `${(usados / heroi.espacosBolsa) * 100}%` }} /></span>
                  <b>{usados}/{heroi.espacosBolsa}</b>
                </>
              ) : <><span>Ouro</span><b>{num(heroi.ouro)}<Moeda /></b></>}
            </div>
          </div>
          <div className="grade">
            {Array.from({ length: CELULAS }, (_, k) => {
              if (guia === 'equip') {
                const it = bolsa[k];
                if (it) {
                  const c = itemCfg(it.item);
                  return (
                    <Cartao
                      key={it.uid} id={it.item} estrelas={c.estrelas} refino={it.refino} nivel={c.nivel}
                      sel={!vendendo && sel === it.uid} novo={it.obtidoEm > recente} trancado={it.trancado}
                      marcado={vendendo && marcados.includes(it.uid)} apagado={vendendo && it.trancado}
                      onClick={() => (vendendo ? !it.trancado && marcar(it.uid) : setSel(it.uid))}
                    />
                  );
                }
                return k < heroi.espacosBolsa ? <div key={k} className="cel" /> : <div key={k} className="cel trancada">{k === heroi.espacosBolsa ? '🔒' : ''}</div>;
              }
              const m = mats[k];
              if (m) return <Cartao key={m[0]} id={m[0]} qtd={m[1]} sel={sel === m[0]} onClick={() => setSel(m[0])} />;
              return <div key={k} className="cel" />;
            })}
          </div>
          {guia === 'equip' && (
            <div className="inv-foot">
              {vendendo ? (
                <>
                  <span className="msg">{marcados.length} selecionados · <b>{num(total)}</b><Moeda /></span>
                  <button className="btn ghost sm" onClick={() => setMarcados(bolsa.filter((i) => !i.trancado && itemCfg(i.item).estrelas === 1).map((i) => i.uid))}>Marcar ★1</button>
                  <button className="btn ghost sm" onClick={() => { setVendendo(false); setMarcados([]); }}>Cancelar</button>
                  <button className="btn prim sm vend" disabled={!marcados.length || ocupado} onClick={vender}>Vender</button>
                </>
              ) : (
                <>
                  <button className="btn ghost sm" disabled={!bolsa.length} onClick={() => setVendendo(true)}>Vender vários</button>
                  {usados >= heroi.espacosBolsa - 2 && <span className="msg dn">Bolsa quase cheia.</span>}
                </>
              )}
            </div>
          )}
        </section>

        {itemSel ? <DetalheItem heroi={heroi} it={itemSel} limpar={() => setSel(null)} />
          : matSel ? <DetalheMaterial heroi={heroi} id={matSel[0]} qtd={matSel[1]} />
          : <aside className="detail vazio-d"><span>Escolha um item.</span></aside>}
      </main>
      {erro && <div className="erro-flut">{erro}</div>}
    </>
  );
}

function DetalheItem({ heroi, it, limpar }: { heroi: EstadoHeroi; it: ItemNaBolsa; limpar: () => void }) {
  const { pedir, ocupado } = useJogo();
  const cfg = itemCfg(it.item);
  const p = principalDe(it);
  const trava = travaDeEquipar(heroi, cfg);
  const alvo = slotAlvo(heroi, it.item);
  const equipado = heroi.itens.find((i) => i.slot === alvo);
  const antes = statusDoHeroi(heroi), depois = poderComTroca(heroi, it.uid, alvo);
  const igual = heroi.itens.some((i) => i.slot && i.item === it.item);
  return (
    <aside className="detail">
      <div className={`d-top r${cfg.estrelas}`}>
        <div className="d-name">{nomeDe(it.item)}</div>
        <div className="d-type">{NOME_SLOT[cfg.slot]} · Nv. {cfg.nivel}{cfg.classe !== 'todas' ? ` · ${cfg.classe}` : ''}</div>
        <div className="d-stars"><Estrelas n={cfg.estrelas} tam={16} /></div>
        <div className="d-art"><Cartao id={it.item} estrelas={cfg.estrelas} /></div>
      </div>
      <div className="d-body">
        <div className="sub"><span>{p.nome}</span><b>{p.txt}</b></div>
        {cfg.set && <div className="sub"><span>Set</span><b>{config.sets.find((s) => s.id === cfg.set)?.nome}</b></div>}
        <div className="small">COMPARADO AO EQUIPADO</div>
        <div className="sub"><span>{equipado ? nomeDe(equipado.item) : 'Vazio'}</span><b>{equipado ? principalDe(equipado).txt : '—'} → {p.txt}</b></div>
        <div className="sub"><span>Poder</span><b>{antes.poder} → {depois.poder} <Dif v={depois.poder - antes.poder} /></b></div>
        {igual && <div className="note">Igual ao equipado.</div>}
        <div className="d-actions col">
          <button className="btn prim" disabled={!!trava || ocupado} onClick={async () => { if (await pedir({ acao: 'equipar', uid: it.uid })) limpar(); }}>
            {trava === 'nivel' ? `Requer Nv. ${cfg.nivel}` : trava === 'classe' ? 'Outra classe' : 'Equipar'}
          </button>
          <div className="d-actions">
            <button className="btn vend" disabled={it.trancado || ocupado} onClick={async () => { if (await pedir({ acao: 'vender_itens', uids: [it.uid] })) limpar(); }}>
              Vender {precoNpc(cfg)}<Moeda h={16} />
            </button>
            <button className="btn ghost" disabled={ocupado} onClick={() => pedir({ acao: 'trancar', uid: it.uid })}>{it.trancado ? 'Destrancar' : 'Trancar'}</button>
          </div>
        </div>
      </div>
    </aside>
  );
}

function DetalheMaterial({ heroi, id, qtd }: { heroi: EstadoHeroi; id: string; qtd: number }) {
  const { pedir, ocupado } = useJogo();
  const m = mercadoria(id);
  const cons = config.consumiveis.find((c) => c.id === id);
  const ferr = config.ferramentas.some((f) => f.id === id);
  const ef = cons?.efeito as { hp?: number; mp?: number; energia?: number } | undefined;
  const emMissao = heroi.fila.some((f) => f.status === 'andamento');
  return (
    <aside className="detail">
      <div className="d-top r1">
        <div className="d-name">{nomeDe(id)}</div>
        <div className="d-type">{cons ? 'Consumível' : ferr ? 'Ferramenta' : 'Material'} · ×{qtd}</div>
        <div className="d-art"><Cartao id={id} qtd={qtd} /></div>
      </div>
      <div className="d-body">
        {ef && <div className="sub"><span>Efeito</span><b>{ef.hp ? `+${ef.hp} HP` : ef.mp ? `+${ef.mp} MP` : `+${ef.energia} energia`}</b></div>}
        {cons?.automatica && <div className="sub"><span>Na missão</span><b>Automática</b></div>}
        <div className="sub"><span>Comerciante paga</span><b>{m?.vende ?? 0}<Moeda /></b></div>
        <div className="d-actions col">
          {ef && (
            <button className="btn prim" disabled={ocupado || (!!ef.hp && emMissao)} onClick={() => pedir(ef.hp ? { acao: 'usar_pocao' } : { acao: 'usar_item', id })}>Usar</button>
          )}
          <div className="d-actions">
            <button className="btn vend" disabled={ocupado} onClick={() => pedir({ acao: 'vender_material', id, qtd: 1 })}>Vender 1</button>
            <button className="btn vend" disabled={ocupado || qtd < 2} onClick={() => pedir({ acao: 'vender_material', id, qtd })}>
              Vender {qtd} · {num((m?.vende ?? 0) * qtd)}<Moeda h={16} />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
