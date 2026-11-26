import { useEffect, useRef, useState, type ReactNode } from 'react';
import { config, type MissaoCfg } from '@hero/engine';
import { IMG } from './icones';

// ---------- formatos (regras de texto: faixa com "–", nada de "~") ----------
export const num = (n: number) => Math.round(n).toLocaleString('pt-BR');
export const faixa = (a: number, b: number) => (a === b ? num(a) : `${num(a)}–${num(b)}`);
export const fmtDur = (min: number) => (min < 60 ? `${min} min` : `${min / 60}h`);
export function fmtRelogio(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  const p = (v: number) => String(v).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(x)}` : `${p(m)}:${p(x)}`;
}
export function fmtHM(horas: number) {
  const H = Math.floor(horas), m = Math.round((horas - H) * 60);
  return H ? `${H}h ${String(m).padStart(2, '0')}min` : `${Math.max(1, m)} min`;
}
export const hora = (ms: number) => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
export function haQuanto(ms: number, agora: number) {
  const m = Math.round((agora - ms) / 60000);
  return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.round(m / 60)}h` : 'ontem';
}

// ---------- nomes da config ----------
const NOMES = new Map<string, string>([
  ...config.itens.map((i) => [i.id, i.nome] as const),
  ...config.materiais.map((i) => [i.id, i.nome] as const),
  ...config.consumiveis.map((i) => [i.id, i.nome] as const),
  ...config.ferramentas.map((i) => [i.id, i.nome] as const),
]);
export const nomeDe = (id: string) => NOMES.get(id) ?? id;

export const TIPOS = {
  cidade: { nome: 'Cidade', ic: 'pergaminho', desc: 'Recados e aulas. Sem risco.' },
  cacada: { nome: 'Caçada', ic: 'espada', desc: 'Monstros, ouro e drops.' },
  coleta: { nome: 'Coleta', ic: 'picareta', desc: 'Materiais e XP de profissão.' },
  masmorra: { nome: 'Masmorra', ic: 'caveira', desc: 'Loot exclusivo. Exige Poder.' },
} as const;
export type TipoMissao = keyof typeof TIPOS;

const PROF = {
  minerador: { nome: 'Minerador', ic: 'picareta' },
  botanista: { nome: 'Botanista', ic: 'folha' },
  lenhador: { nome: 'Lenhador', ic: 'machado' },
  pescador: { nome: 'Pescador', ic: 'peixe' },
} as Record<string, { nome: string; ic: string }>;

export const iconeDaMissao = (m: MissaoCfg) => (m.tipo === 'coleta' && m.profissao ? PROF[m.profissao].ic : TIPOS[m.tipo].ic);
export const subDaMissao = (m: MissaoCfg) => (m.tipo === 'coleta' && m.profissao ? `Coleta · ${PROF[m.profissao].nome}` : TIPOS[m.tipo].nome);
export const profissaoDe = (m: MissaoCfg) => (m.profissao ? PROF[m.profissao].nome : '');

// ---------- peças pequenas ----------
export const Moeda = ({ h = 18 }: { h?: number }) => <img className="coin" style={{ height: h }} src={IMG.ouro} alt="ouro" />;
export const Energia = ({ h = 16 }: { h?: number }) => <img style={{ height: h }} src={IMG.energia} alt="energia" />;
export const Ampulheta = () => <i className="hg" />;

/** Perigo: sempre 5 caveiras; ativas em cinza (1–3) ou vermelho (4–5). */
export function Caveiras({ p }: { p: number }) {
  return (
    <span className="skulls" aria-label={`Perigo ${p}`}>
      {[1, 2, 3, 4, 5].map((k) => (
        <span key={k} className={`sk-w${k <= p ? ' on' : ''}`}>
          <i className={`sk${k <= p ? (p >= 4 ? ' r' : ' g') : ''}`} />
        </span>
      ))}
    </span>
  );
}

/** ⓘ que abre no hover e também no clique/toque. */
export function Tip({ children, className = 'tip' }: { children: ReactNode; className?: string }) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setAberto(false); };
    document.addEventListener('click', fora);
    return () => document.removeEventListener('click', fora);
  }, [aberto]);
  return (
    <button type="button" ref={ref} className={`${className}${aberto ? ' aberto' : ''}`} onClick={() => setAberto(!aberto)}>
      i<span className="tipbox">{children}</span>
    </button>
  );
}
