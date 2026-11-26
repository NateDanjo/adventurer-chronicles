// Cartão de item (estilo Genshin dos mockups): fundo da raridade, arte, 5 estrelas, tag de refino.
import { config, item as itemCfg, valorPrincipal, statusDoHeroi, type EstadoHeroi, type ItemNaBolsa } from '@hero/engine';
import { arteDe } from './artes';
import { Ic } from './icones';
import { nomeDe, num } from './comum';

const A = config.ajustes;

export const NOME_SLOT: Record<string, string> = {
  arma: 'Arma', secundaria: 'Secundária', cabeca: 'Cabeça', peito: 'Peito', pernas: 'Pernas', pes: 'Pés', maos: 'Mãos',
  anel1: 'Anel I', anel2: 'Anel II', anel: 'Anel', amuleto: 'Amuleto', corpo1: 'Corpo I', corpo2: 'Corpo II', corpo: 'Corpo',
  artefato: 'Artefato',
};

const NOME_STATUS: Record<string, string> = {
  dano: 'Dano', defesaFisica: 'Def. física', defesaMagica: 'Def. mágica', criticoPorcento: 'Crítico',
  hpMax: 'HP máx', bonusXpPorcento: 'Bônus XP',
};

/** "Def. física 4" / "Crítico 3%" */
export function principalDe(i: ItemNaBolsa | { item: string; nivel?: number; refino?: number }) {
  const cfg = itemCfg(i.item);
  const st = A.slots[cfg.slot].status as string;
  const v = valorPrincipal(cfg, i.nivel ?? 1, i.refino ?? 0);
  const pct = st === 'criticoPorcento' || st === 'bonusXpPorcento';
  return { nome: NOME_STATUS[st] ?? st, valor: v, txt: `${v}${pct ? '%' : ''}` };
}

export function Estrelas({ n, tam = 12 }: { n: number; tam?: number }) {
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map((k) => <i key={k} className={k <= n ? `on r${n}` : ''} style={{ width: tam, height: tam }} />)}
    </span>
  );
}

const GLIFO_SLOT: Record<string, string> = { arma: 'espada' };

/** Cartão 96×118 (ou mini). `id` = item da config ou material. */
export function Cartao({
  id, estrelas = 1, refino = 0, nivel, qtd, sel, novo, trancado, mini, onClick, marcado, apagado,
}: {
  id: string; estrelas?: number; refino?: number; nivel?: number; qtd?: number; sel?: boolean; novo?: boolean;
  trancado?: boolean; mini?: boolean; onClick?: () => void; marcado?: boolean; apagado?: boolean;
}) {
  const arte = arteDe(id);
  const eq = config.itens.find((i) => i.id === id);
  return (
    <button
      type="button"
      className={`card r${estrelas}${sel ? ' sel' : ''}${mini ? ' mini' : ''}${apagado ? ' apagado' : ''}`}
      onClick={onClick}
      title={nomeDe(id)}
    >
      <div className="art">
        {arte ? <img src={arte} alt="" /> : <Ic k={GLIFO_SLOT[eq?.slot ?? ''] ?? 'classe'} className="ic big" />}
      </div>
      {refino > 0 && <span className="rtag">R{refino}</span>}
      {novo && <i className="novo" />}
      {trancado && <span className="lock">🔒</span>}
      {marcado && <span className="marc">✓</span>}
      <div className="foot">
        {qtd !== undefined ? <b className="qtd">×{num(qtd)}</b> : <Estrelas n={estrelas} tam={mini ? 8 : 11} />}
        {nivel !== undefined && !mini && <span className="nv">Nv. {nivel}</span>}
      </div>
    </button>
  );
}

/** Cartão vazio de um slot do herói. */
export function SlotVazio({ slot, sel, onClick }: { slot: string; sel?: boolean; onClick?: () => void }) {
  return (
    <button type="button" className={`card empty${sel ? ' sel' : ''}${slot === 'artefato' ? ' artf' : ''}`} onClick={onClick}>
      <i className="vz-spark" />
    </button>
  );
}

/** Poder do herói se trocasse o item do slot (prévia; quem decide é o servidor). */
export function poderComTroca(h: EstadoHeroi, uidNovo: string | null, slot: string) {
  const itens = h.itens.map((i) => {
    if (i.uid === uidNovo) return { ...i, slot };
    if (i.slot === slot) return { ...i, slot: null };
    return i;
  });
  return statusDoHeroi({ ...h, itens });
}

/** Diferença com sinal e cor. */
export function Dif({ v, pct }: { v: number; pct?: boolean }) {
  const r = Math.round(v * 10) / 10;
  if (!r) return <span className="flat">—</span>;
  return <span className={r > 0 ? 'up' : 'dn'}>{r > 0 ? '▲' : '▼'}{Math.abs(r)}{pct ? '%' : ''}</span>;
}
