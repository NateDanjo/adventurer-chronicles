import { useEffect, useState } from 'react';
import { leitura } from '@hero/engine';
import { useJogo } from '../store';
import { agoraLocal, modoLocal } from '../local';

/** Hora do SERVIDOR (o relógio do PC pode estar errado), atualizada a cada segundo. */
export function useAgora(passoMs = 1000) {
  const desvio = useJogo((s) => s.desvioRelogio);
  const ler = () => (modoLocal ? agoraLocal() : Date.now() + desvio);
  const [agora, setAgora] = useState(ler);
  useEffect(() => {
    setAgora(ler());
    const t = setInterval(() => setAgora(ler()), modoLocal ? Math.min(passoMs, 250) : passoMs);
    return () => clearInterval(t);
  }, [desvio, passoMs]); // eslint-disable-line react-hooks/exhaustive-deps
  return agora;
}

/** Herói + valores do momento (HP, MP e energia com a regeneração). Só para mostrar. */
export function useHeroiAgora() {
  const heroi = useJogo((s) => s.heroi);
  const agora = useAgora();
  return { heroi, agora, l: heroi ? leitura(heroi, agora) : null };
}
