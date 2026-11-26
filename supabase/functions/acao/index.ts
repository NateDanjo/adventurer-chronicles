// Edge Function "acao": a ÚNICA porta de escrita do jogo.
// 1. confere quem é o jogador (login)  2. carrega o herói  3. aplica a ação com a hora DO SERVIDOR
// 4. grava tudo numa transação (com trava de concorrência)  5. devolve o estado novo.
// A regra do jogo está na engine (supabase/functions/_shared/engine, gerada de engine/src).

import { createClient } from 'npm:@supabase/supabase-js@2';
import { processarAcao, leitura, extrasParaSalvar, ErroJogo } from '../_shared/engine/index.js';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const URL_SB = Deno.env.get('SUPABASE_URL')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const admin = createClient(URL_SB, SERVICE, { auth: { persistSession: false } });

const novaSemente = () => crypto.getRandomValues(new Uint32Array(1))[0];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ erro: 'acao_invalida' }, 405);

  const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '');
  const { data: u, error: eu } = await admin.auth.getUser(token);
  if (eu || !u?.user) return json({ erro: 'sem_login' }, 401);
  const userId = u.user.id;

  let pedido;
  try {
    pedido = await req.json();
  } catch {
    return json({ erro: 'acao_invalida' }, 400);
  }

  // Até 3 tentativas se outra aba gravar ao mesmo tempo (conflito de rev).
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    const { data: carregado, error: el } = await admin.rpc('heroi_estado', { p_user: userId });
    if (el) return json({ erro: 'banco', detalhe: el.message }, 500);

    const agora = Date.now();
    let r;
    try {
      r = processarAcao(carregado ?? null, pedido, userId, { agora, gerarId: () => crypto.randomUUID(), novaSemente });
    } catch (e) {
      if (e instanceof ErroJogo) return json({ erro: e.codigo }, 400);
      throw e;
    }

    if (r.estado && r.mudou) {
      const { data: rev, error: es } = await admin.rpc('salvar_heroi', {
        p_estado: { ...r.estado, ...extrasParaSalvar() },
        p_rev: r.novo ? null : r.estado.rev,
        p_diario: r.diario,
      });
      if (es) {
        if (es.message?.includes('conflito')) continue;
        if (es.code === '23505') {
          return json({ erro: es.message?.includes('nome') ? 'nome_em_uso' : 'ja_tem_heroi' }, 400);
        }
        return json({ erro: 'banco', detalhe: es.message }, 500);
      }
      r.estado.rev = rev as number;
    }

    return json({
      agora,
      heroi: r.estado,
      leitura: r.estado ? leitura(r.estado, agora) : null,
      diario: r.diario,
    });
  }
  return json({ erro: 'conflito' }, 409);
});
