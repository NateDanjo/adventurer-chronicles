# Adventurer Chronicles · instruções para o Claude Code

RPG de fantasia **IDLE** de navegador do Nate (Danjo), designer. Fase 1 = web no PC.

## Como falar com o Nate
- Português do Brasil, simples. Chame de Nate ou Danjo.
- Ele não é programador: quando der erro, diga o que **ele** faz (passos curtos) e automatize o resto.
- Nunca peça chave secreta no chat (vai no `.env.local`, já no `.gitignore`).
- Design e balanceamento são decisões dele: proponha, marque "proposta" e pergunte.
- Não mande prints/screenshots para ele.

## Economia de token (seguir sempre)
- Leia `docs/regras.md` e `docs/estado.md`. Leia **só** o doc da tela da tarefa (`docs/telas/<tela>.md`).
- `docs/formulas.md`, `docs/fase-1.md`, `docs/arte.md`, `docs/economia.md` só quando a tarefa pedir.
- Para código/CSS de mockup, use `mockups-leves/<Tela>.leve.html` (sem imagens, ~80% menor). Nunca leia `mockups/*.html` inteiro nem vários mockups.
- Não leia `node_modules`, `web/dist`, `package-lock.json` nem a pasta `../Arts`.
- Ao terminar uma tarefa: atualize `docs/estado.md` (o que mudou + próximo passo) e faça commit.

## Regras de ouro (não quebrar)
1. **É um idle.** Nada em tempo real; o herói age sozinho pelas regras configuradas antes.
2. **O servidor manda.** A tela só chama ações (`iniciar_missao`, `coletar`, `fugir`, `usar_estalagem`, `equipar`...). A hora que vale é a do servidor.
3. **Missão guarda só** `started_at`, `ends_at` e `seed`; resultado com RNG determinístico ao terminar.
4. **Valores que mudam com o tempo** (HP, MP, energia) = valor + `*_updated_at`, regeneração aplicada na leitura. Sem cron.
5. **Lógica fora da tela**: regras em `engine/` (TS puro, sem React/Supabase), usada na tela (prévia) e no servidor (verdade).
6. **Números só em `config/`.**
7. **Save com `save_version`** e migração.
8. RLS: jogador só **lê** as próprias linhas; escrita só por RPC/Edge Function.

## Stack
React + TypeScript + Vite + Zustand (`web/`) · engine TS + Vitest (`engine/`) · Supabase: Postgres, Auth, RLS, Edge Functions (`supabase/`) · Netlify · npm workspaces · fontes EB Garamond + Cinzel.

## Estrutura
```
docs/         regras, estado, formulas, fase-1, arte, economia, telas/  (não editar decisões sem o Nate)
mockups/      referência visual (só leitura) · mockups-leves/ = versão para ler código
config/       números do jogo (JSON, das planilhas do Claude)
engine/ web/ supabase/ scripts/
```
- Artes: `../Arts/Organizado` → `npm run artes` (WebP em `web/public/assets`). Arte de cada item em `web/src/ui/artes.ts`.

## Marcos (um por vez; no fim, diga ao Nate o que testar)
1. Base · 2. Engine + config · 3. Servidor (tabelas, RLS, ações, fila) · 4. Telas (Missões → Personagem → Inventário → Bem-vindo → Home) · 5. Ponta a ponta · 6. Oficina, Mapa, Habilidades, Loja.

## Modo local (só dev)
`?local` na URL (ou sem `.env.local`): roda a engine no navegador, salva no localStorage, barra TESTE acelera o tempo.

## Antes de dizer "pronto"
`npm test` e `npm run build` passando · tela em 1920×1080 sem rolagem · nenhum número novo fora de `config/` · nenhuma escrita direta da tela no banco · `docs/estado.md` atualizado.
