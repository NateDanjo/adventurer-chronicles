// Loja: na Fase 1 do protótipo só o Comerciante (NPC, preço fixo). Mercado e Crystal vêm depois.
import { useState } from 'react';
import { config, estoqueDoComerciante, mercadoria, precoNpc, item as itemCfg } from '@hero/engine';
import { useJogo } from '../store';
import { useHeroiAgora } from '../ui/tempo';
import { Medal } from '../ui/icones';
import { Moeda, nomeDe, num } from '../ui/comum';
import { Cartao } from '../ui/itens';

const POR = 7;
const desc = (id: string) => {
  const c = config.consumiveis.find((x) => x.id === id);
  const ef = c?.efeito as { hp?: number; mp?: number; energia?: number } | undefined;
  if (ef?.hp) return `+${ef.hp} HP`;
  if (ef?.mp) return `+${ef.mp} MP`;
  if (ef?.energia) return `+${ef.energia} energia`;
  const f = config.ferramentas.find((x) => x.id === id);
  return f ? 'Ferramenta' : '';
};

export default function Loja() {
  const { heroi } = useHeroiAgora();
  const { pedir, ocupado, erro } = useJogo();
  const [qtd, setQtd] = useState<Record<string, number>>({});
  const [pag, setPag] = useState(0);
  if (!heroi) return null;

  const estoque = estoqueDoComerciante();
  const q = (id: string) => qtd[id] ?? 1;
  const ferr = (id: string) => config.ferramentas.some((f) => f.id === id);

  type Linha = { chave: string; id: string; nome: string; estrelas: number; preco: number; qtd: number; uid?: string };
  const venda: Linha[] = [
    ...heroi.itens.filter((i) => !i.slot && !i.trancado).map((i) => {
      const c = itemCfg(i.item);
      return { chave: i.uid, id: i.item, nome: nomeDe(i.item), estrelas: c.estrelas, preco: precoNpc(c), qtd: 1, uid: i.uid };
    }),
    ...Object.entries(heroi.materiais).filter(([, n]) => n > 0).map(([id, n]) => ({
      chave: id, id, nome: nomeDe(id), estrelas: 1, preco: mercadoria(id)?.vende ?? 0, qtd: n,
    })),
  ];
  const paginas = Math.max(1, Math.ceil(venda.length / POR));
  const p = Math.min(pag, paginas - 1);

  return (
    <>
      <div className="mis-head loja-head">
        <div className="gtabs ltabs">
          <button className="gtab on"><Medal k="casa" tam="xs" />Comerciante</button>
          <button className="gtab" disabled title="Em breve">🔒 Mercado</button>
          <button className="gtab" disabled title="Em breve">🔒 Crystal</button>
        </div>
        <div className="rule" />
        <div className="ptitle"><div className="kicker">CIDADE 1</div><div className="pt">Loja</div></div>
      </div>
      <main className="tl-main loja-grid">
        <section className="panel lcol">
          <div className="lhead comprar"><h2>COMPRAR</h2><span>Você tem <b>{num(heroi.ouro)}</b><Moeda /></span></div>
          {estoque.map((m) => {
            const tem = heroi.materiais[m.id] ?? 0;
            const total = m.compra! * q(m.id);
            const jaTem = ferr(m.id) && tem > 0;
            return (
              <div key={m.id} className="lrow">
                <Cartao id={m.id} mini />
                <div className="tt">
                  <div className="nm">{m.nome}{tem > 0 && <span className="tag">TEM {ferr(m.id) ? '' : tem}</span>}</div>
                  <div className="sb">{desc(m.id)}</div>
                </div>
                {!ferr(m.id) ? (
                  <div className="qtd">
                    <button className="pm" onClick={() => setQtd({ ...qtd, [m.id]: Math.max(1, q(m.id) - 1) })}>−</button>
                    <b>{q(m.id)}</b>
                    <button className="pm" onClick={() => setQtd({ ...qtd, [m.id]: Math.min(99, q(m.id) + 1) })}>+</button>
                  </div>
                ) : <div className="qtd" />}
                <button
                  className="btn prim sm comp"
                  disabled={ocupado || jaTem || heroi.ouro < total}
                  onClick={() => pedir({ acao: 'comprar', id: m.id, qtd: ferr(m.id) ? 1 : q(m.id) })}
                >
                  {jaTem ? 'Já tem' : <>{num(total)}<Moeda h={16} /></>}
                </button>
              </div>
            );
          })}
        </section>

        <section className="panel lcol">
          <div className="lhead vender"><h2>VENDER</h2><span>{venda.length} itens</span></div>
          {venda.length === 0 && <div className="vazio-l">Bolsa vazia.</div>}
          {venda.slice(p * POR, (p + 1) * POR).map((l) => (
            <div key={l.chave} className="lrow">
              <Cartao id={l.id} estrelas={l.estrelas} mini qtd={l.uid ? undefined : l.qtd} />
              <div className="tt">
                <div className="nm">{l.nome}</div>
                <div className="sb">{l.preco}<Moeda h={14} /> cada</div>
              </div>
              <button
                className="btn sm vend"
                disabled={ocupado}
                onClick={() => pedir(l.uid ? { acao: 'vender_itens', uids: [l.uid] } : { acao: 'vender_material', id: l.id, qtd: 1 })}
              >
                +{l.preco}<Moeda h={16} />
              </button>
              {!l.uid && l.qtd > 1 && (
                <button className="btn sm vend" disabled={ocupado} onClick={() => pedir({ acao: 'vender_material', id: l.id, qtd: l.qtd })}>
                  Tudo +{num(l.preco * l.qtd)}<Moeda h={16} />
                </button>
              )}
            </div>
          ))}
          {paginas > 1 && (
            <div className="paginas">
              <button disabled={p === 0} onClick={() => setPag(p - 1)}>‹</button>
              {p + 1} / {paginas}
              <button disabled={p >= paginas - 1} onClick={() => setPag(p + 1)}>›</button>
            </div>
          )}
          {erro && <div className="note erro-linha">{erro}</div>}
        </section>
      </main>
    </>
  );
}
