import { create } from 'zustand';
import type { Session } from '@supabase/supabase-js';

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
};

// Só estado da tela. Ouro, XP, loot e HP nunca são gravados daqui: vêm do servidor.
export const useJogo = create<Estado>((set) => ({
  aba: 'missoes',
  setAba: (aba) => set({ aba }),
  session: null,
  carregando: true,
  setSession: (session) => set({ session, carregando: false }),
}));

if (import.meta.env.DEV) (window as unknown as { __hc: typeof useJogo }).__hc = useJogo;
