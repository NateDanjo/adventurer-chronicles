// MODO LOCAL (só no "npm run dev", com ?local na URL ou sem .env.local).
// Roda a MESMA engine do servidor dentro do navegador, salvando no localStorage,
// com o tempo acelerado (1× / 60× / 600×). Serve para jogar e testar sem publicar nada.
// Em produção isto não existe: lá o servidor manda.
import { processarAcao, leitura, config, type EntradaDiario, type EstadoHeroi, type Pedido } from '@hero/engine';

const K_SAVE = 'hc-local-save', K_DIARIO = 'hc-local-diario', K_REL = 'hc-local-relogio';

export const modoLocal: boolean =
  import.meta.env.VITE_ARTEFATO === '1' ||
  import.meta.env.DEV &&
  (new URLSearchParams(location.search).has('local') ||
    !import.meta.env.VITE_SUPABASE_URL || String(import.meta.env.VITE_SUPABASE_URL).includes('COLE'));

type Relogio = { real: number; jogo: number; vel: number };
function lerRel(): Relogio {
  try { const r = JSON.parse(localStorage.getItem(K_REL) ?? ''); if (r?.vel) return r; } catch { /* novo */ }
  return { real: Date.now(), jogo: Date.now(), vel: 1 };
}
let rel = lerRel();

/** Hora do jogo no modo local (anda mais rápido com a velocidade de teste). */
export const agoraLocal = () => rel.jogo + (Date.now() - rel.real) * rel.vel;
export const velocidade = () => rel.vel;
export function setVelocidade(vel: number) {
  rel = { real: Date.now(), jogo: agoraLocal(), vel };
  localStorage.setItem(K_REL, JSON.stringify(rel));
}
/** Pula o tempo (ex.: +1h), como se o jogador tivesse saído. */
export function pularTempo(ms: number) {
  rel = { real: Date.now(), jogo: agoraLocal() + ms, vel: rel.vel };
  localStorage.setItem(K_REL, JSON.stringify(rel));
}
export function reiniciarLocal() {
  localStorage.removeItem(K_SAVE); localStorage.removeItem(K_DIARIO); localStorage.removeItem(K_REL);
  location.reload();
}

export function lerDiarioLocal(): EntradaDiario[] {
  try { return JSON.parse(localStorage.getItem(K_DIARIO) ?? '[]'); } catch { return []; }
}

let seq = 0;
export async function acaoLocal(pedido: Pedido) {
  const agora = agoraLocal();
  let salvo: EstadoHeroi | null = null;
  try { salvo = JSON.parse(localStorage.getItem(K_SAVE) ?? 'null'); } catch { /* vazio */ }
  const r = processarAcao(salvo, pedido, 'local', {
    agora,
    gerarId: () => crypto.randomUUID?.() ?? `l-${Date.now()}-${++seq}`,
    novaSemente: () => Math.floor(Math.random() * 2 ** 32),
  });
  if (r.estado && r.mudou) {
    r.estado.rev = (r.estado.rev ?? 0) + 1;
    localStorage.setItem(K_SAVE, JSON.stringify(r.estado));
  }
  if (r.diario.length) {
    const corte = agora - config.ajustes.missoes.diarioHoras * 3_600_000;
    const tudo = [...[...r.diario].reverse(), ...lerDiarioLocal()]
      .filter((e) => e.terminadaEm >= corte)
      .slice(0, config.ajustes.missoes.diarioMaxMissoes);
    localStorage.setItem(K_DIARIO, JSON.stringify(tudo));
  }
  await new Promise((ok) => setTimeout(ok, 80)); // simula a ida ao servidor
  return { agora, heroi: r.estado, leitura: r.estado ? leitura(r.estado, agora) : null, diario: r.diario };
}
