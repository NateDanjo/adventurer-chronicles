import { useEffect } from 'react';
import { supabase } from './supabase';
import { ABAS, useJogo } from './store';
import Nav from './components/Nav';
import Login from './components/Login';

export default function App() {
  const { session, carregando, setSession, aba } = useJogo();

  useEffect(() => {
    if (!supabase) {
      setSession(null);
      return;
    }
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [setSession]);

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
      <main className="tela" />
    </div>
  );
}
