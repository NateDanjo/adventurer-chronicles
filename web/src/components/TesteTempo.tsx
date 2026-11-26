// Controle de teste (só no modo local): acelera o tempo, pula horas e reinicia o save.
import { useState } from 'react';
import { pularTempo, reiniciarLocal, setVelocidade, velocidade } from '../local';
import { useJogo } from '../store';

export default function TesteTempo() {
  const [vel, setVel] = useState(velocidade());
  const [apagar, setApagar] = useState(false);
  const pedir = useJogo((s) => s.pedir);
  const mudar = (v: number) => { setVelocidade(v); setVel(v); };
  const pular = (h: number) => { pularTempo(h * 3_600_000); pedir({ acao: 'estado' }); };
  return (
    <div className="teste-tempo">
      <span className="kick">TESTE</span>
      {[1, 60, 600].map((v) => <button key={v} className={vel === v ? 'on' : ''} onClick={() => mudar(v)}>{v}×</button>)}
      <button onClick={() => pular(1)}>+1h</button>
      <button onClick={() => pular(8)}>+8h</button>
      <button className={apagar ? 'on' : ''} onClick={() => (apagar ? reiniciarLocal() : setApagar(true))} onMouseLeave={() => setApagar(false)}>{apagar ? 'Apagar?' : '↺'}</button>
    </div>
  );
}
