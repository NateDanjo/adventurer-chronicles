// Início (Home v3, enxuta): herói na faixa do cenário; embaixo Cidade 1, Jornada e Próximo passo.
import {
  config, missao as missaoCfg, xpParaOProximo, item as itemCfg, travaDeEquipar, statusDoHeroi, poderDoItemNoSlot,
  type EstadoHeroi,
} from '@hero/engine';
import { useJogo, type AbaId } from '../store';
import { useHeroiAgora } from '../ui/tempo';
import { IMG, Medal } from '../ui/icones';
import { Ampulheta, Caveiras, Moeda, fmtDur, fmtRelogio, hora, iconeDaMissao, num, subDaMissao } from '../ui/comum';

/** Base dos arquivos ("/" no jogo, "./" no artefato do Claude). */
const B = import.meta.env.BASE_URL;

const C = config.ajustes.cura;

type Passo = { txt: string; acao: string; ir: () => void };

function proximosPassos(h: EstadoHeroi, setAba: (a: AbaId) => void, iniciar: (id: string) => void): Passo[] {
  const p: Passo[] = [];
  const rodando = h.fila.some((f) => f.status === 'andamento');
  if (!h.missoesFeitas.includes('primeiro-recado') && !rodando) p.push({ txt: 'Primeiro recado', acao: 'Iniciar', ir: () => iniciar('primeiro-recado') });
  if (h.pontosAtributo > 0) p.push({ txt: `${h.pontosAtributo} pontos de atributo`, acao: 'Distribuir', ir: () => setAba('personagem') });
  const melhor = h.itens.some((i) => !i.slot && !travaDeEquipar(h, itemCfg(i.item)) && poderDoItemNoSlot(h, i.uid) > statusDoHeroi(h).poder);
  if (melhor) p.push({ txt: 'Item melhor na bolsa', acao: 'Equipar', ir: () => setAba('inventario') });
  if ((h.materiais['pocao-de-vida'] ?? 0) === 0 && h.ouro >= C.pocaoVidaPreco) p.push({ txt: 'Sem poções', acao: 'Comprar', ir: () => setAba('loja') });
  if (h.itens.filter((i) => !i.slot).length >= h.espacosBolsa - 2) p.push({ txt: 'Bolsa quase cheia', acao: 'Vender', ir: () => setAba('loja') });
  if (!rodando) p.push({ txt: 'Herói livre', acao: 'Missões', ir: () => setAba('missoes') });
  return p.slice(0, 3);
}

export default function Inicio() {
  const { heroi, l, agora } = useHeroiAgora();
  const { setAba, pedir, ocupado, setDiario, setJornada } = useJogo();
  if (!heroi || !l) return null;

  const xpMax = heroi.nivel >= config.ajustes.nivel.maximo ? 1 : xpParaOProximo(heroi.nivel);
  const run = heroi.fila.find((f) => f.status === 'andamento');
  const fila = heroi.fila.filter((f) => f.status === 'fila');
  const emMissao = !!run;
  const passos = proximosPassos(heroi, setAba, (id) => pedir({ acao: 'iniciar_missao', missao: id }));
  const rapidas = ['recados-na-cidade', 'aula-na-academia', 'slimes-do-prado', 'guarda-noturna']
    .map((id) => missaoCfg(id)).filter((m) => !m.requisito?.nivel || m.requisito.nivel <= heroi.nivel).slice(0, 4);

  return (
    <>
      <div className="cenario" style={{ backgroundImage: `linear-gradient(90deg, rgba(14,9,4,.92) 0%, rgba(14,9,4,.55) 45%, rgba(14,9,4,.1) 100%), url(${IMG.cenario})` }}>
        <div className="cen-in">
          <div className="ring sm big2"><div><img src={IMG.avatar(heroi.avatar)} alt="" /></div></div>
          <div className="cen-mid">
            <div className="hf-name"><span className="hname">{heroi.nome}</span><span className="cls">{heroi.classe.toUpperCase()} · NÍVEL {heroi.nivel}</span></div>
            <div className="cen-bars">
              <img src={IMG.xp} alt="XP" /><span className="bar xp-bar"><i style={{ width: `${Math.min(100, (heroi.xp / xpMax) * 100)}%` }} /></span><span className="v">{heroi.nivel >= config.ajustes.nivel.maximo ? 'MÁX' : `${num(heroi.xp)}/${num(xpMax)}`}</span>
              <img src={IMG.hp} alt="HP" /><span className="bar hp-bar"><i style={{ width: `${(l.hp / l.status.hpMax) * 100}%` }} /></span><span className="v">{Math.floor(l.hp)}/{l.status.hpMax}</span>
              <img src={IMG.mp} alt="MP" /><span className="bar mp-bar"><i style={{ width: `${(l.mp / l.status.mpMax) * 100}%` }} /></span><span className="v">{Math.floor(l.mp)}/{l.status.mpMax}</span>
            </div>
          </div>
          <div className="poderbox"><span className="kicker">PODER</span><b>{num(l.status.poder)}</b></div>
          <div className="hf-act">
            <button className="ibtn" title="Estalagem" disabled={ocupado || emMissao || l.hp >= l.status.hpMax || heroi.ouro < C.estalagemPreco} onClick={() => pedir({ acao: 'usar_estalagem' })}>
              <Medal k="casa" />{C.estalagemPreco}<Moeda h={16} />
            </button>
            <button className="ibtn" title="Poção de Vida" disabled={ocupado || emMissao || l.hp >= l.status.hpMax || !(heroi.materiais['pocao-de-vida'] ?? 0)} onClick={() => pedir({ acao: 'usar_pocao' })}>
              <img src={`${B}assets/consumiveis/pocao-hp.webp`} alt="" className="ibimg" />×{heroi.materiais['pocao-de-vida'] ?? 0}
            </button>
          </div>
        </div>
      </div>

      <main className="tl-main home-grid">
        <section className="panel cidade">
          <div className="ph"><h2>CIDADE 1</h2><span className="zs">ZONA SEGURA</span></div>
          <div className="lugares">
            {([
              ['Estalagem', 'casa', () => pedir({ acao: 'usar_estalagem' }), emMissao],
              ['Comerciante', 'frasco', () => setAba('loja'), false],
              ['Quadro', 'pergaminho', () => setAba('missoes'), false],
              ['Bolsa', 'classe', () => setAba('inventario'), false],
            ] as const).map(([n, ic, f, off]) => (
              <button key={n} className="lugar" disabled={off || ocupado} onClick={f}><Medal k={ic} tam="lg" /><span>{n}</span></button>
            ))}
          </div>
        </section>

        <section className="panel jornada">
          <div className="ph"><h2>JORNADA</h2><button className="btn ghost sm" onClick={() => setDiario(true)}>Diário</button></div>
          {run ? (() => {
            const m = missaoCfg(run.missao);
            const total = run.terminaEm! - run.iniciadaEm!, falta = run.terminaEm! - agora;
            return (
              <div className="jrun">
                <div className={`jtop t-${m.tipo}`}>
                  <img src={IMG.missao(m.tipo)} alt="" />
                  <div><div className="d-name">{m.nome}</div><div className="d-type">{subDaMissao(m)}</div></div>
                  <div className="jt"><Ampulheta />{fmtRelogio(falta)}</div>
                </div>
                <span className="bar run-bar"><i style={{ width: `${Math.min(100, (1 - falta / total) * 100)}%` }} /></span>
                <div className="run-meta"><Caveiras p={m.perigo} /><span>termina às {hora(run.terminaEm!)}</span>{fila.length > 0 && <span>+{fila.length} na fila</span>}</div>
                <button className="btn sm" onClick={() => setJornada(true)}>Ver jornada</button>
              </div>
            );
          })() : (
            <div className="jlivre">
              <div className="livre"><Medal k="casa" /><b>{heroi.filaPausada ? 'Fila pausada' : 'Herói livre'}</b></div>
              {rapidas.map((m) => (
                <div key={m.id} className="qrow">
                  <Medal k={iconeDaMissao(m)} />
                  <div className="tt"><div className="nm">{m.nome}</div><div className="sb"><Ampulheta />{fmtDur(m.duracaoMin)} · <b>{m.xp}</b> XP</div></div>
                  <button className="btn prim sm" disabled={ocupado || l.energia < m.energia} onClick={() => pedir({ acao: 'iniciar_missao', missao: m.id })}>Iniciar</button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel passos-p">
          <div className="ph"><h2>PRÓXIMO PASSO</h2></div>
          {passos.map((p, k) => (
            <div key={p.txt} className={`passo-r${k === 0 ? ' prim' : ''}`}>
              <i className="sparkle" /><span>{p.txt}</span>
              <button className={`btn sm${k === 0 ? ' prim' : ''}`} disabled={ocupado} onClick={p.ir}>{p.acao}</button>
            </div>
          ))}
        </section>
      </main>
    </>
  );
}
