import { useEffect } from 'react';
import { supabase } from './supabase';
import { ABAS, useJogo } from './store';
import Nav from './components/Nav';
import Login from './components/Login';
import PainelTeste from './components/PainelTeste';

export default function App() {
  const { session, carregando, setSession, aba, pedir } = useJogo();

  useEffect(() => {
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

  if (carregando) return <div className="parch" />;
  if (!session) return <Login />;

  const nome = ABAS.find((a) => a.id === aba)?.nome;
  return (
    <div className="parch">
      <Nav />
      <div className="pagehead">
        <h1>{nome}</h1>
        <div className="rule" />
      </div>
      <main className="tela">{import.meta.env.DEV && <PainelTeste />}</main>
    </div>
  );
}
