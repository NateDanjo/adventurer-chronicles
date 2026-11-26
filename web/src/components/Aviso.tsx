// Aviso no canto quando uma missão termina (some sozinho depois de alguns segundos).
import { useEffect } from 'react';
import { missao as missaoCfg } from '@hero/engine';
import { useJogo } from '../store';
import { Espolio, STATUS } from './Diario';

const DURACAO_MS = 6000;

export default function Aviso() {
  const { aviso, setAviso, setDiario } = useJogo();
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), DURACAO_MS);
    return () => clearTimeout(t);
  }, [aviso, setAviso]);
  if (!aviso) return null;
  const s = STATUS[aviso.status];
  const nome = missaoCfg(aviso.missao).nome;
  return (
    <div className="toast" role="status">
      <span className={`res ${s.cls}`}>{s.icone}</span>
      <div className="t">
        <div className="nm">{nome}{aviso.status === 'concluida' ? ' concluída' : aviso.status === 'hp_zerou' ? ' · HP zerou' : ' · fugiu'}</div>
        <div className="sb"><Espolio e={aviso} /></div>
      </div>
      <button className="btn ghost" onClick={() => { setAviso(null); setDiario(true); }}>Relatório</button>
    </div>
  );
}
