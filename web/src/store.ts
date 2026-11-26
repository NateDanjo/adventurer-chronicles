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
  /** true até a 1ª resposta do servidor (evita piscar a tela de criar herói). */
  primeiraCarga: boolean;
  erro: string | null;
  pedir: (p: Pedido) => Promise<boolean>;

  // janelas globais
  jornadaAberta: boolean;
  setJornada: (v: boolean) => void;
  diarioAberto: boolean;
  setDiario: (v: boolean) => void;
  /** Aviso no canto da última missão resolvida. */
  aviso: EntradaDiario | null;
  setAviso: (v: EntradaDiario | null) => void;
  /** Janela "Bem-vindo de volta" (compacto = só subiu de nível jogando). */
  bemVindo: { entradas: EntradaDiario[]; compacto: boolean; fora: number } | null;
  setBemVindo: (v: Estado['bemVindo']) => void;
};

const K_VISTO = 'hc-visto';

// Ouro, XP, loot e HP nunca são gravados daqui: tudo vem do servidor.
export const useJogo = create<Estado>((set, get) => ({
  aba: 'inicio',
  setAba: (aba) => set({ aba, erro: null }),
  session: null,
  carregando: true,
  setSession: (session) => set({ session, carregando: false }),

  heroi: null,
  leitura: null,
  desvioRelogio: 0,
  ultimoDiario: [],
  ocupado: false,
  primeiraCarga: true,
  erro: null,
  pedir: async (p) => {
    set({ ocupado: true, erro: null });
    try {
      const r = await acao(p);
      // Bem-vindo de volta: ao entrar, se terminou jornada com o jogador fora; subiu de nível jogando: compacto.
      let visto = 0;
      try { visto = Number(localStorage.getItem(K_VISTO) ?? 0); localStorage.setItem(K_VISTO, String(r.agora)); } catch { /* sem storage */ }
      const subiu = r.diario.some((e) => e.resultado && e.resultado.nivelDepois > e.resultado.nivelAntes);
      if (p.acao === 'estado' && r.diario.length) {
        set({ bemVindo: { entradas: [...r.diario].reverse(), compacto: false, fora: visto ? r.agora - visto : 0 } });
      } else if (subiu && !get().bemVindo) {
        set({ bemVindo: { entradas: r.diario, compacto: true, fora: 0 } });
      }
      set({
        heroi: r.heroi,
        leitura: r.leitura,
        desvioRelogio: r.agora - Date.now(),
        ultimoDiario: r.diario,
        ocupado: false,
        primeiraCarga: false,
        ...(r.diario.length && p.acao !== 'estado' ? { aviso: r.diario[r.diario.length - 1] } : {}),
      });
      return true;
    } catch (e) {
      set({ ocupado: false, primeiraCarga: false, erro: e instanceof ErroServidor ? e.message : 'Erro. Tente de novo.' });
      return false;
    }
  },

  jornadaAberta: false,
  setJornada: (jornadaAberta) => set({ jornadaAberta }),
  diarioAberto: false,
  setDiario: (diarioAberto) => set({ diarioAberto, jornadaAberta: false }),
  aviso: null,
  setAviso: (aviso) => set({ aviso }),
  bemVindo: null,
  setBemVindo: (bemVindo) => set({ bemVindo }),
}));

if (import.meta.env.DEV) (window as unknown as { __hc: typeof useJogo }).__hc = useJogo;
