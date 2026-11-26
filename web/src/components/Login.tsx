import { useState, type FormEvent } from 'react';
import { supabase } from '../supabase';

type Fase = 'digitar' | 'enviando' | 'enviado';

export default function Login() {
  const [email, setEmail] = useState('');
  const [fase, setFase] = useState<Fase>('digitar');
  const [erro, setErro] = useState('');

  async function entrar(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setErro('');
    setFase('enviando');
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) {
      setErro(error.status === 429 ? 'Muitas tentativas. Espere.' : 'E-mail inválido.');
      setFase('digitar');
    } else {
      setFase('enviado');
    }
  }

  return (
    <div className="parch login">
      <form className="panel lbox" onSubmit={entrar}>
        <div className="brand lg">Adventurer Chronicles</div>
        <div className="lrule" />
        {!supabase ? (
          <p className="aviso">Falta o .env.local.</p>
        ) : fase === 'enviado' ? (
          <>
            <p className="ok">Link enviado.</p>
            <p className="mail">{email}</p>
            <button type="button" className="btn ghost" onClick={() => setFase('digitar')}>
              Voltar
            </button>
          </>
        ) : (
          <>
            <label className="lab" htmlFor="email">E-MAIL</label>
            <input
              id="email"
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {erro && <p className="aviso">{erro}</p>}
            <button className="btn prim" disabled={fase === 'enviando'}>
              Entrar
            </button>
          </>
        )}
      </form>
    </div>
  );
}
