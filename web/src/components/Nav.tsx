import { config } from '@hero/engine';
import { supabase } from '../supabase';
import { modoLocal } from '../local';
import TesteTempo from './TesteTempo';
import { ABAS, useJogo, type AbaId } from '../store';
import { useHeroiAgora } from '../ui/tempo';
import { IMG, Medal } from '../ui/icones';
import { fmtRelogio, num } from '../ui/comum';

/** Abas que ainda não existem no protótipo. */
const EM_BREVE: AbaId[] = ['mapa', 'habilidades'];

export default function Nav() {
  const { aba, setAba, jornadaAberta, setJornada } = useJogo();
  const { heroi, l, agora } = useHeroiAgora();
  if (!heroi) {
    return (
      <nav>
        <div className="esq-nav"><div className="brand">Adventurer Chronicles</div>{modoLocal && <TesteTempo />}</div>
        <div className="tabs"><span className="novo-heroi">NOVO HERÓI · REGIÃO 1</span></div>
        <div className="navr" />
      </nav>
    );
  }
  const energia = Math.floor(l?.energia ?? 0);
  const rodando = heroi.fila.find((f) => f.status === 'andamento');
  const naFila = heroi.fila.filter((f) => f.status === 'fila').length;
  const estado = heroi.filaPausada ? 'paused' : rodando ? 'busy' : 'idle';
  const selo: Partial<Record<AbaId, number>> = { personagem: heroi.pontosAtributo };

  return (
    <nav>
      <div className="esq-nav"><div className="brand">Adventurer Chronicles</div>{modoLocal && <TesteTempo />}</div>
      <div className="tabs">
        {ABAS.map((a) => {
          const off = EM_BREVE.includes(a.id);
          return (
            <button key={a.id} className={`${a.id === aba ? 'on' : ''}${off ? ' off' : ''}`} disabled={off} title={off ? 'Em breve' : undefined} onClick={() => setAba(a.id)}>
              {a.nome}
              {!!selo[a.id] && <i className="nsel">+{selo[a.id]}</i>}
            </button>
          );
        })}
      </div>
      <div className="navr">
        <button className={`syncb ${estado}${jornadaAberta ? ' open' : ''}`} title="Jornada" onClick={() => setJornada(!jornadaAberta)}>
          <Medal k="sync" />
          <span>{heroi.filaPausada ? 'Fila pausada' : rodando ? fmtRelogio(rodando.terminaEm! - agora) : 'Livre'}</span>
          {naFila > 0 && <span className="qn">+{naFila}</span>}
        </button>
        <div className="cur">
          <span>{num(heroi.ouro)}<img src={IMG.ouro} alt="ouro" /></span>
          <span>{energia}/{config.ajustes.regeneracao.energiaMax}<img src={IMG.energia} alt="energia" /></span>
          <span>{num(heroi.crystal)}<img src={IMG.crystal} alt="crystal" /></span>
        </div>
        {!modoLocal && <button className="sair" onClick={() => supabase?.auth.signOut()}>Sair</button>}
      </div>
    </nav>
  );
}
