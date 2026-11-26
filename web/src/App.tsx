import { useEffect, useRef } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { modoLocal } from './local';
import { useJogo } from './store';
import { useAgora } from './ui/tempo';
import Nav from './components/Nav';
import Login from './components/Login';
import Jornada from './components/Jornada';
import Diario from './components/Diario';
import Aviso from './components/Aviso';
import BemVindo from './components/BemVindo';
import Missoes from './telas/Missoes';
import Inicio from './telas/Inicio';
import Personagem from './telas/Personagem';
import Inventario from './telas/Inventario';
import Loja from './telas/Loja';
import CriarHeroi from './telas/CriarHeroi';
import './ui/jogo.css';
import './ui/telas.css';

/** Quando a missão em andamento termina, pede ao servidor para coletar (ele confere a hora). */
function useColetaAutomatica() {
  const { heroi, ocupado, pedir } = useJogo();
  const agora = useAgora();
  const pedido = useRef<string | null>(null);
  const run = heroi?.fila.find((f) => f.status === 'andamento');
  useEffect(() => {
    if (!run || ocupado || agora < run.terminaEm!) return;
    if (pedido.current === run.uid) return;
    pedido.current = run.uid;
    pedir({ acao: 'coletar' }).then(() => {
      // se o servidor ainda não considerou terminada, tenta de novo daqui a pouco
      setTimeout(() => { if (pedido.current === run.uid) pedido.current = null; }, 5000);
    });
  }, [run, ocupado, agora, pedir]);
}

export default function App() {
  const { session, carregando, setSession, aba, pedir, heroi, primeiraCarga } = useJogo();

  useEffect(() => {
    if (modoLocal) {
      setSession({ user: { id: 'local' } } as unknown as Session);
      return;
    }
    if (!supabase) {
      setSession(null);
      return;
    }
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [setSession]);

  // Ao entrar: pede o estado ao servidor (ele resolve as missões que terminaram).
  const userId = session?.user.id;
  useEffect(() => {
    if (userId) pedir({ acao: 'estado' });
  }, [userId, pedir]);

  useColetaAutomatica();

  if (carregando) return <div className="parch" />;
  if (!session) return <Login />;
  if (primeiraCarga) return <div className="parch"><Nav /></div>;

  let tela;
  if (!heroi) tela = <CriarHeroi />;
  else if (aba === 'missoes') tela = <Missoes />;
  else if (aba === 'personagem') tela = <Personagem />;
  else if (aba === 'inventario') tela = <Inventario />;
  else if (aba === 'loja') tela = <Loja />;
  else tela = <Inicio />;

  return (
    <div className="parch">
      <Nav />
      {tela}
      <Jornada />
      <Diario />
      <Aviso />
      <BemVindo />
    </div>
  );
}
