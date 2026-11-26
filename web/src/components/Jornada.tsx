// Pop da jornada (abre pelo ícone de sync da barra): missão em andamento, fila, pausa por HP baixo.
import { useEffect, useRef } from 'react';
import { config, espacosDaFila, missao as missaoCfg } from '@hero/engine';
import { useJogo } from '../store';
import { useHeroiAgora } from '../ui/tempo';
import { Ic, Medal } from '../ui/icones';
import { Ampulheta, fmtDur, fmtRelogio, hora, iconeDaMissao, subDaMissao } from '../ui/comum';

const PASSO_PAUSA = 0.1;
const NIVEL_2A_VAGA = config.ajustes.missoes.espacosDaFila.find((e) => e.espacos > 1)?.nivel;

export default function Jornada() {
  const { heroi, agora } = useHeroiAgora();
  const { jornadaAberta, setJornada, setDiario, pedir, ocupado, erro } = useJogo();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!jornadaAberta) return;
    const fora = (e: MouseEvent) => {
      const alvo = e.target as HTMLElement;
      if (!ref.current?.contains(alvo) && !alvo.closest('.syncb')) setJornada(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setJornada(false);
    document.addEventListener('click', fora);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('click', fora); document.removeEventListener('keydown', esc); };
  }, [jornadaAberta, setJornada]);

  if (!jornadaAberta || !heroi) return null;

  const run = heroi.fila.find((f) => f.status === 'andamento');
  const fila = heroi.fila.filter((f) => f.status === 'fila').sort((a, b) => a.posicao - b.posicao);
  const vagas = espacosDaFila(heroi.nivel);
  const pausa = heroi.pausarHpAbaixo;
  const pausaPct = Math.round((pausa ?? config.ajustes.missoes.pausarComHpAbaixoPadrao) * 100);
  const mudarPausa = (v: number | null) => pedir({ acao: 'definir_pausa', valor: v === null ? null : Math.round(v * 10) / 10 });

  return (
    <div className="syncpop" ref={ref}>
      <div className="qsec">EM ANDAMENTO</div>
      <div className="run-box">
        {run ? (() => {
          const m = missaoCfg(run.missao);
          const total = run.terminaEm! - run.iniciadaEm!;
          const falta = run.terminaEm! - agora;
          return (
            <>
              <div className="run-top"><Medal k={iconeDaMissao(m)} /><div className="t"><div className="nm">{m.nome}</div><div className="sb">{subDaMissao(m)} · {fmtDur(m.duracaoMin)}</div></div></div>
              <span className="bar run-bar"><i style={{ width: `${Math.min(100, (1 - falta / total) * 100)}%` }} /></span>
              <div className="run-meta"><span className="left"><Ampulheta />{fmtRelogio(falta)}</span><span>termina às {hora(run.terminaEm!)}</span></div>
              <div className="run-actions"><button className="btn flee" disabled={ocupado} onClick={() => pedir({ acao: 'fugir' })}><i className="fp" />Fugir</button></div>
            </>
          );
        })() : (
          <div className="run-top"><Medal k="casa" /><div className="t"><div className="nm" style={{ color: '#CDBB93' }}>Herói na cidade</div><div className="sb">{heroi.filaPausada ? 'Fila pausada.' : 'Livre.'}</div></div></div>
        )}
      </div>
      {heroi.filaPausada && (
        <div className="pausedwarn"><span>HP baixo. Cure ou continue.</span><button className="btn" disabled={ocupado} onClick={() => pedir({ acao: 'continuar' })}>Continuar</button></div>
      )}
      <div className="qbox">
        <div className="qsec">FILA <b>{fila.length}/{vagas}</b></div>
        {Array.from({ length: vagas }, (_, i) => {
          const f = fila[i];
          if (!f) return <div key={i} className="qslot"><span className="num">{i + 1}</span><div className="t">Vazio</div></div>;
          const m = missaoCfg(f.missao);
          return (
            <div key={f.uid} className="qslot full">
              <span className="num">{i + 1}</span><Medal k={iconeDaMissao(m)} />
              <div className="t"><div className="nm">{m.nome}</div><div className="sb"><Ampulheta />{fmtDur(m.duracaoMin)}</div></div>
              <button className="xbtn" title="Tirar da fila" disabled={ocupado} onClick={() => pedir({ acao: 'tirar_da_fila', uid: f.uid })}>×</button>
            </div>
          );
        })}
        {NIVEL_2A_VAGA && heroi.nivel < NIVEL_2A_VAGA && (
          <div className="qslot lk"><span className="num">{vagas + 1}</span><Ic k="cadeado" /><div className="t">Nv. {NIVEL_2A_VAGA}</div></div>
        )}
        <div className="pause">
          <span>Pausar com HP abaixo de</span>
          <span className="step">
            <button disabled={ocupado || pausa === null || pausaPct <= 10} onClick={() => mudarPausa((pausa ?? 0) - PASSO_PAUSA)}>−</button>
            <b>{pausaPct}%</b>
            <button disabled={ocupado || pausa === null || pausaPct >= 90} onClick={() => mudarPausa((pausa ?? 0) + PASSO_PAUSA)}>+</button>
          </span>
          <button
            className={`tg${pausa === null ? ' off' : ''}`}
            aria-label="Ligar ou desligar a pausa"
            disabled={ocupado}
            onClick={() => mudarPausa(pausa === null ? config.ajustes.missoes.pausarComHpAbaixoPadrao : null)}
          />
        </div>
      </div>
      {erro && <div className="note erro-linha">{erro}</div>}
      <div className="pop-foot">
        <button className="btn ghost" onClick={() => setDiario(true)}>Diário</button>
        <button className="btn" onClick={() => setJornada(false)}>Fechar</button>
      </div>
    </div>
  );
}
