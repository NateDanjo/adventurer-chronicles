import { supabase } from '../supabase';
import { ABAS, useJogo } from '../store';

const ASSET = '/assets/icones';

export default function Nav() {
  const { aba, setAba, heroi, leitura } = useJogo();
  const ouro = heroi?.ouro ?? 0;
  const energia = Math.floor(leitura?.energia ?? 0);
  const materiais = Object.values(heroi?.materiais ?? {}).reduce((a, b) => a + b, 0);
  const rodando = heroi?.fila.find((f) => f.status === 'andamento');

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
        <button className={`syncb ${heroi?.filaPausada ? 'paused' : rodando ? 'busy' : 'idle'}`} title="Jornada">
          <span className="medal">
            <i className="ic ic-sync" />
          </span>
          <span>{heroi?.filaPausada ? 'Fila pausada' : rodando ? 'Em missão' : 'Livre'}</span>
        </button>
        <div className="cur">
          <span>{ouro}<img src={`${ASSET}/icon-coin-single.webp`} alt="ouro" /></span>
          <span>{energia}<img src={`${ASSET}/icon-energy.webp`} alt="energia" /></span>
          <span>{materiais}<img src={`${ASSET}/icon-stone.webp`} alt="materiais" /></span>
        </div>
        <button className="sair" onClick={() => supabase?.auth.signOut()}>
          Sair
        </button>
      </div>
    </nav>
  );
}
