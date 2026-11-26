import { config } from './config';

const H = config.ajustes.horaDoMundo;

/** Hora do mundo (igual à de Eorzea): hora UTC × fator. Só ambientação na Fase 1. */
export function horaDoMundo(agoraMs: number) {
  const mundoMs = agoraMs * H.fatorSobreUtc;
  const d = new Date(mundoMs);
  return { hora: d.getUTCHours(), minuto: d.getUTCMinutes() };
}

/** Início do dia de jogo atual (reset diário às 00:00 UTC). */
export function inicioDoDia(agoraMs: number): number {
  const [h, m] = H.resetDiarioUtc.split(':').map(Number);
  const d = new Date(agoraMs);
  let reset = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m);
  if (reset > agoraMs) reset -= 86_400_000;
  return reset;
}
