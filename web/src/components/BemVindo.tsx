// "Bem-vindo de volta": abre ao entrar se alguma jornada terminou com o jogador fora.
// Subiu de nível jogando: abre a versão compacta (só a faixa do nível).
import { useEffect } from 'react';
import { config, missao as missaoCfg, item as itemCfg, statusDoHeroi } from '@hero/engine';
import { useJogo } from '../store';
import { useHeroiAgora } from '../ui/tempo';
import { IMG, Medal } from '../ui/icones';
import { Ampulheta, Moeda, fmtDur, hora, iconeDaMissao, num } from '../ui/comum';
import { Cartao } from '../ui/itens';
import { STATUS } from './Diario';

const N = config.ajustes.nivel;

function tempoFora(ms: number) {
  const m = Math.round(ms / 60000);
  return m < 60 ? `${m} min fora` : `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}min fora`;
}

export default function BemVindo() {
  const { bemVindo, setBemVindo, setAba, setDiario } = useJogo();
  const { heroi, l } = useHeroiAgora();
  useEffect(() => {
    if (!bemVindo) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setBemVindo(null);
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [bemVindo, setBemVindo]);
  if (!bemVindo || !heroi || !l) return null;

  const { entradas, compacto, fora } = bemVindo;
  const comRes = entradas.filter((e) => e.resultado);
  const nivelAntes = Math.min(...comRes.map((e) => e.resultado!.nivelAntes), heroi.nivel);
  const subiu = heroi.nivel - nivelAntes;
  const xp = comRes.reduce((s, e) => s + e.resultado!.xp, 0);
  const ouro = comRes.reduce((s, e) => s + e.resultado!.ouro, 0);
  const pocoes = comRes.reduce((s, e) => s + e.resultado!.pocoesUsadas, 0);
  const caiu = entradas.some((e) => e.status === 'hp_zerou');
  const espolio = new Map<string, number>();
  for (const e of comRes) for (const x of e.resultado!.espolio) espolio.set(x.item, (espolio.get(x.item) ?? 0) + x.qtd);
  const perdido = comRes.flatMap((e) => e.resultado!.perdidoBolsaCheia);
  const iniciante = comRes.some((e) => e.resultado!.bolsaDoIniciante);

  const ir = (a: 'personagem' | 'loja') => { setBemVindo(null); setAba(a); };
  const fechar = () => setBemVindo(null);

  const faixa = (
    <div className={`bv-nivel${caiu && !subiu ? ' ferido' : ''}`}>
      <div className="medal-nv"><span>NÍVEL</span><b>{heroi.nivel}</b></div>
      <div className="bv-nt">
        {subiu > 0 ? <><div className="big">Nv. {nivelAntes} → Nv. {heroi.nivel}</div><div className="sb">+<b>{num(xp)}</b> XP</div></>
          : caiu ? <><div className="big">Voltou ferido</div><div className="sb">+<b>{num(xp)}</b> XP · 50% do espólio</div></>
          : <div className="big">+<b>{num(xp)}</b> XP</div>}
      </div>
      {subiu > 0 && (
        <div className="bv-ganhos">
          <div><b>+{subiu * N.pontosAtributoPorNivel}</b><span>Atributos</span></div>
          <div><b>+{subiu * N.pontosHabilidadePorNivel}</b><span>Habilidade</span></div>
          <div><b>+{subiu * config.ajustes.status.hpPorNivel}</b><span>HP máx</span></div>
        </div>
      )}
    </div>
  );

  return (
    <div className="veil" onClick={(ev) => ev.target === ev.currentTarget && fechar()}>
      <div className={`modal bv${compacto ? ' compacto' : ''}`} role="dialog" aria-label="Bem-vindo de volta">
        <div className="m-head">
          <Medal k="pergaminho" tam="lg" />
          <div className="info">
            <div className="kicker">{compacto ? 'SUBIU DE NÍVEL' : 'BEM-VINDO DE VOLTA'}</div>
            <div className="nm">{heroi.nome}</div>
            {!compacto && fora > 0 && <div className="meta">{tempoFora(fora)}</div>}
          </div>
          <div className="ring sm"><div><img src={IMG.avatar(heroi.avatar)} alt="" /></div></div>
          <button className="xbtn" onClick={fechar}>×</button>
        </div>
        {faixa}
        {!compacto && (
          <div className="bv-cols">
            <div className="bv-col">
              <div className="small">JORNADAS</div>
              {entradas.slice(0, 5).map((e) => {
                const m = missaoCfg(e.missao), s = STATUS[e.status];
                return (
                  <div key={e.uid} className="bv-j">
                    <Medal k={iconeDaMissao(m)} tam="sm" />
                    <div className="tt"><div className="nm">{m.nome}</div><div className="sb"><Ampulheta />{fmtDur(m.duracaoMin)} · {hora(e.terminadaEm)}</div></div>
                    <span className={`risk ${s.risco}`}>{s.selo}</span>
                  </div>
                );
              })}
              {entradas.length > 5 && <div className="note">+{entradas.length - 5}</div>}
              <div className="sub"><span>Total</span><b>{num(ouro)}<Moeda /> · <b>{num(xp)}</b> XP</b></div>
            </div>
            <div className="bv-col">
              <div className="small">ESPÓLIO</div>
              <div className="bv-esp">
                {[...espolio].slice(0, 8).map(([id, q]) => {
                  const eq = config.itens.find((i) => i.id === id);
                  return <Cartao key={id} id={id} mini estrelas={eq?.estrelas ?? 1} qtd={eq ? undefined : q} novo />;
                })}
                {espolio.size === 0 && <span className="note">Nada.</span>}
              </div>
              {iniciante && <div className="sub"><span>Bolsa do iniciante</span><b className="ok">✓</b></div>}
              {perdido.length > 0 && <div className="note dn">Ficou para trás: {perdido.reduce((s, p) => s + p.qtd, 0)}</div>}
            </div>
            <div className="bv-col">
              <div className="small">HERÓI AGORA</div>
              <div className="sub"><span>HP</span><b>{Math.floor(l.hp)}/{statusDoHeroi(heroi).hpMax}</b></div>
              <div className="sub"><span>Energia</span><b>{Math.floor(l.energia)}/{config.ajustes.regeneracao.energiaMax}</b></div>
              <div className="sub"><span>Poções usadas</span><b>{pocoes}</b></div>
              <div className="sub"><span>Ouro</span><b>{num(heroi.ouro)}<Moeda /></b></div>
            </div>
          </div>
        )}
        <div className="bv-foot">
          {!compacto && <button className="btn ghost sm" onClick={() => { fechar(); setDiario(true); }}>Diário</button>}
          <span className="esp" />
          {caiu && !compacto && <button className="btn sm" onClick={() => ir('loja')}>Poções</button>}
          {heroi.pontosAtributo > 0 && <button className="btn prim sm" onClick={() => ir('personagem')}>Atributos ({heroi.pontosAtributo})</button>}
          <button className="btn sm" onClick={fechar}>Continuar</button>
        </div>
      </div>
    </div>
  );
}
