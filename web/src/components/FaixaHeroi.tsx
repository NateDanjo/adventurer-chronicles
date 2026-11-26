// Faixa do herói (só em Missões, Personagem e Inventário): avatar, nome, classe, HP/MP, estalagem e poção.
import { config } from '@hero/engine';
import { useJogo } from '../store';
import { useHeroiAgora } from '../ui/tempo';
import { IMG, Medal } from '../ui/icones';
import { fmtHM, Moeda, Tip } from '../ui/comum';

const R = config.ajustes.regeneracao;
const C = config.ajustes.cura;

export default function FaixaHeroi() {
  const { heroi, l } = useHeroiAgora();
  const { pedir, ocupado } = useJogo();
  if (!heroi || !l) return null;

  const hpMax = l.status.hpMax, mpMax = l.status.mpMax;
  const emMissao = heroi.fila.some((f) => f.status === 'andamento');
  const pocoes = heroi.materiais['pocao-de-vida'] ?? 0;
  const cheio = l.hp >= hpMax;

  return (
    <div className="panel heroframe">
      <div className="ring sm"><div><img src={IMG.avatar(heroi.avatar)} alt="" /></div></div>
      <div className="hf-mid">
        <div className="hf-name">
          <span className="hname">{heroi.nome}</span>
          <span className="cls"><Medal k="classe" tam="xs" />{heroi.classe.toUpperCase()} · NÍVEL {heroi.nivel}</span>
        </div>
        <div className="hf-bars">
          <b className="hpl">HP</b>
          <span className="bar hp-bar"><i style={{ width: `${(l.hp / hpMax) * 100}%` }} /></span>
          <span className="v">{Math.floor(l.hp)}/{hpMax}</span>
          <Tip>
            <b>+{R.hpPorHora} HP</b> por hora, também em missão.{' '}
            {cheio ? <b>Cheio.</b> : <>Cheio em <b>{fmtHM((hpMax - l.hp) / R.hpPorHora)}</b>.</>}
          </Tip>
          <b className="mpl">MP</b>
          <span className="bar mp-bar"><i style={{ width: `${(l.mp / mpMax) * 100}%` }} /></span>
          <span className="v">{Math.floor(l.mp)}/{mpMax}</span>
          <Tip>
            <b>+{R.mpPorHora} MP</b> por hora.{' '}
            {l.mp >= mpMax ? <b>Cheio.</b> : <>Cheio em <b>{fmtHM((mpMax - l.mp) / R.mpPorHora)}</b>.</>}
          </Tip>
        </div>
      </div>
      <div className="hf-act">
        <button
          className="ibtn"
          title="Estalagem: cura HP e MP"
          disabled={ocupado || emMissao || cheio || heroi.ouro < C.estalagemPreco}
          onClick={() => pedir({ acao: 'usar_estalagem' })}
        >
          <Medal k="casa" />{C.estalagemPreco}<Moeda h={16} />
        </button>
        <button
          className="ibtn"
          title={`Poção de Vida: +${C.pocaoVidaCura} HP`}
          disabled={ocupado || emMissao || cheio || pocoes === 0}
          onClick={() => pedir({ acao: 'usar_pocao' })}
        >
          <Medal k="frasco" />×{pocoes}
        </button>
      </div>
    </div>
  );
}
