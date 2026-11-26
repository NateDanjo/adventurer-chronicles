// Aviso no canto quando um craft da Oficina fica pronto (some sozinho).
import { useEffect } from 'react';
import { config } from '@hero/engine';
import { useJogo } from '../store';
import { nomeDe } from '../ui/comum';
import { TileOficina } from '../telas/Oficina';

const DURACAO_MS = 5000;

export default function AvisoOficina() {
  const { craftPronto: c, setCraftPronto, aviso, setAba } = useJogo();
  useEffect(() => {
    if (!c) return;
    const t = setTimeout(() => setCraftPronto(null), DURACAO_MS);
    return () => clearTimeout(t);
  }, [c, setCraftPronto]);
  if (!c) return null;
  const r = config.oficina.receitas.find((x) => x.id === c.receita);
  if (!r) return null;
  const of = config.oficina.oficios.find((o) => o.id === r.oficio)!;
  return (
    <div className="toast" role="status" style={aviso ? { bottom: 128 } : undefined}>
      <TileOficina id={r.resultado} />
      <div className="t">
        <div className="nm">{nomeDe(r.resultado)}{c.qtd * r.qtd > 1 ? ` ×${c.qtd * r.qtd}` : ''}</div>
        <div className="sb">
          ✓ Pronto · {c.quem === 'voce' ? <>+{r.xp * c.qtd} <b>XP</b> {of.nome}</> : 'Feito pelo Mestre'}
          {c.nivel && <> · <b style={{ color: '#FFD45E' }}>{of.nome} Nv. {c.nivel}!</b></>}
        </div>
      </div>
      <button className="btn ghost" onClick={() => { setCraftPronto(null); setAba('oficina'); }}>Oficina</button>
    </div>
  );
}
