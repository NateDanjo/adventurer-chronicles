import { create } from 'zustand';
import type { Session } from '@supabase/supabase-js';
import type { EntradaDiario, EstadoHeroi, Pedido } from '@hero/engine';
import { acao, ErroServidor, type RespostaServidor } from './servidor';

export const ABAS = [
  { id: 'inicio', nome: 'Início' },
  { id: 'personagem', nome: 'Personagem' },
  { id: 'inventario', nome: 'Inventário' },
  { id: 'missoes', nome: 'Missões' },
  { id: 'oficina', nome: 'Oficina' },
  { id: 'loja', nome: 'Loja' },
  { id: 'mapa', nome: 'Mapa' },
  { id: 'habilidades', nome: 'Habilidades' },
] as const;

export type AbaId = (typeof ABAS)[number]['id'];

type Estado = {
  aba: AbaId;
  setAba: (aba: AbaId) => void;
  session: Session | null;
  carregando: boolean;
  setSession: (s: Session | null) => void;

  /** Último estado que o servidor mandou. Só leitura. */
  heroi: EstadoHeroi | null;
  leitura: RespostaServidor['leitura'];
  /** Diferença entre o relógio do servidor e o do PC (ms). */
  desvioRelogio: number;
  /** Missões resolvidas na última chamada (para o relatório). */
  ultimoDiario: EntradaDiario[];
  ocupado: boolean;
  erro: string | null;
  pedir: (p: Pedido) => Promise<boolean>;
};

// Ouro, XP, loot e HP nunca são gravados daqui: tudo vem do servidor.
export const useJogo = create<Estado>((set) => ({
  aba: 'missoes',
  setAba: (aba) => set({ aba }),
  session: null,
  carregando: true,
  setSession: (session) => set({ session, carregando: false }),

  heroi: null,
  leitura: null,
  desvioRelogio: 0,
  ultimoDiario: [],
  ocupado: false,
  erro: null,
  pedir: async (p) => {
    set({ ocupado: true, erro: null });
    try {
      const r = await acao(p);
      set({
        heroi: r.heroi,
        leitura: r.leitura,
        desvioRelogio: r.agora - Date.now(),
        ultimoDiario: r.diario,
        ocupado: false,
      });
      return true;
    } catch (e) {
      set({ ocupado: false, erro: e instanceof ErroServidor ? e.message : 'Erro. Tente de novo.' });
      return false;
    }
  },
}));

if (import.meta.env.DEV) (window as unknown as { __hc: typeof useJogo }).__hc = useJogo;
