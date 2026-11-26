import { supabase } from '../supabase';
import { ABAS, useJogo } from '../store';

const ASSET = '/assets/icones';

export default function Nav() {
  const { aba, setAba } = useJogo();

  return (
    <nav>
      <div className="brand">Hero Chronicle</div>
      <div className="tabs">
        {ABAS.map((a) => (
          <button key={a.id} className={a.id === aba ? 'on' : ''} onClick={() => setAba(a.id)}>
            {a.nome}
          </button>
        ))}
      </div>
      <div className="navr">
        <button className="syncb idle" title="Jornada">
          <span className="medal">
            <i className="ic ic-sync" />
          </span>
          <span>Livre</span>
        </button>
        {/* Valores reais chegam do servidor no Marco 3. */}
        <div className="cur">
          <span>0<img src={`${ASSET}/icon-coin-single.webp`} alt="ouro" /></span>
          <span>0<img src={`${ASSET}/icon-energy.webp`} alt="energia" /></span>
          <span>0<img src={`${ASSET}/icon-stone.webp`} alt="materiais" /></span>
        </div>
        <button className="sair" onClick={() => supabase?.auth.signOut()}>
          Sair
        </button>
      </div>
    </nav>
  );
}
