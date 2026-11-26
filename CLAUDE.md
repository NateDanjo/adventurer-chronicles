# Hero Chronicle · instruções para o Claude Code

RPG de fantasia **IDLE** para navegador, projeto pessoal do Nate (Danjo), designer. Este repositório é a Fase 1: **só web no PC**, com o caminho aberto para celular depois.

O loop é simples: o jogador escolhe uma atividade, inicia o timer e sai. Quando volta, vê o relatório. **O jogador não vê a luta.** Toda mecânica precisa mudar um número no relatório.

## Como falar com o Nate
- Português do Brasil. Explicações simples, e só aprofunda quando for preciso. Chame ele de Nate ou Danjo.
- Ele é designer, não programador. Quando algo der errado, diga o que **ele** precisa fazer (passo a passo curto) e o que **você** pode automatizar. Automatize tudo o que der.
- Nunca peça para ele colar chaves secretas no chat. Elas vão no `.env.local`, que já está no `.gitignore`.
- Decisões de design e de balanceamento são dele. Se precisar decidir algo que não está nos docs, proponha, marque como "proposta" e pergunte.

## Onde está o contexto
- `docs/contexto-rpg.md`: documento mestre (mundo, telas, regras, decisões). Leia antes de qualquer tela nova.
- `docs/fase-1.md`: o que entra na Fase 1 (nível máx. 10, sem masmorras, sets, armas, minérios, hora do mundo).
- `docs/regras-texto.md`: regra de texto da interface. **Vale para toda tela.**
- `docs/oficina.md`, `docs/primeiros-passos.md`, `docs/home.md`, `docs/bem-vindo.md`: telas mais novas.
- `mockups/*.html`: mockups autocontidos e funcionais feitos no Claude. São a **referência visual e de comportamento**. Reaproveite o CSS deles (cores, fontes, pergaminho, sparkle, medalhões, cartões 96×118). Cada um tem atalhos na URL (ex.: `Missoes-PC.html#quadro`) listados no `contexto-rpg.md`.
- `config/*.json`: todos os números, exportados das planilhas do Claude ("Dados do jogo" e "Balanceamento de Missões"). Valores de exemplo, ainda em aprovação.
- Artes originais: `../Arts` (pasta irmã, fora do repositório). PNGs recortados em `../Arts/Equipement/PNG` e `../Arts/Icons/PNG`; cenário em `../Arts/Background`; mapa em `../Arts/Map/Cidade.jpg`. Copie para `web/public/assets` por script (convertendo para WebP), nunca à mão.

## Regras de ouro (não quebrar)
1. **É um idle.** Nada de ação em tempo real. O herói usa habilidades e poções sozinho, pelas regras configuradas antes.
2. **O servidor manda.** A tela nunca grava ouro, XP, loot ou HP. Ela só chama ações (`iniciar_missao`, `coletar`, `fugir`, `usar_estalagem`, `equipar`...). Quem confere a hora e calcula o resultado é o servidor, com a hora **dele** (o relógio do PC pode ser adiantado).
3. **Missão guarda só início, fim e semente.** `started_at`, `ends_at` (hora do servidor) e um `seed` sorteado no início. O resultado é calculado ao terminar, com RNG determinístico a partir do seed. Recarregar a página não muda o loot.
4. **Valores que mudam com o tempo são calculados na leitura.** HP, MP e energia ficam salvos como "valor + quando foi atualizado" e a regeneração é aplicada ao ler. Nada de cron atualizando todo herói.
5. **Lógica separada da tela.** Toda regra do jogo fica em `engine/`, TypeScript puro, sem React e sem Supabase. A mesma engine roda na tela (prévias) e no servidor (a verdade).
6. **Números só na config.** Nenhum número de balanceamento solto no código. Mudou a planilha, muda o JSON.
7. **Save com versão.** Todo save tem `save_version` e existe uma função de migração para saves antigos.

## Stack
| Parte | Tecnologia |
|---|---|
| Tela | React + TypeScript + Vite |
| Estado da tela | Zustand |
| Motor | TypeScript puro em `engine/`, testado com Vitest |
| Servidor | Supabase: Postgres, Auth, Row Level Security, Edge Functions (Deno/TypeScript) |
| Hospedagem | Netlify (pasta `web/`) |
| Fontes | EB Garamond + Cinzel |

Use npm workspaces (`engine`, `web`). As Edge Functions precisam importar a engine: se o import relativo não funcionar no deploy, crie um script que copia `engine/src` para `supabase/functions/_shared/engine` antes do deploy.

## Estrutura
```
CLAUDE.md
COMECE-AQUI.md        ← passos do Nate e o primeiro prompt
docs/                 ← contexto e decisões (não editar sem o Nate pedir)
mockups/              ← referência visual (só leitura)
config/               ← números do jogo (JSON)
engine/               ← regras do jogo (puro, testado)
web/                  ← React
supabase/             ← migrations (tabelas, RLS) e functions
scripts/              ← automações (copiar/otimizar artes, exportar config etc.)
```

## Regras de interface (resumo; detalhes no contexto-rpg.md e no regras-texto.md)
- PC otimizado para **1920×1080** (área útil cerca de 1920×950), **sempre sem rolagem**, como um jogo.
- Painéis e guias com tamanho fixo: trocar de guia nunca muda o tamanho do quadro. Lista longa usa **paginação**, não rolagem.
- Letra nunca pequena demais. Se não couber, separe em mais guias.
- **Pouco texto.** Número + ícone no lugar de frase. Rótulos com até 3 palavras, avisos com até 1 linha. Regra se explica uma vez: no tutorial ou num ⓘ.
- Tooltip abre também com **clique/toque**, nunca só hover. Áreas clicáveis com 44 px ou mais (caminho do celular).
- Visual: pergaminho escuro, marrom + dourado, serifa. Barra de navegação fina no topo com abas centralizadas, ícone de jornada (sync) e moedas à direita.
- Abas: Início, Personagem, Inventário, Missões, Oficina, Loja, Mapa, Habilidades.
- Faixa do herói (avatar + HP/MP) só em Missões, Personagem e Inventário.
- **Sparkle** (estrela de 4 pontas com lados curvos, `--spark` no CSS da Habilidades-PC.html) no lugar de todo losango.
- Ouro sempre como número + ícone da moeda, nunca "45 ouro". **XP** escrito em negrito.
- Comparações: antes → depois, ganho em verde, perda em vermelho, sem mudança com "—".
- Perigo: sempre 5 caveiras. Raridade: sempre 5 estrelas (cinza, verde, azul, roxo, dourado).
- Nada de "~" para aproximado: use faixa ("60–80 XP").

## Fórmulas principais (os números estão em `config/ajustes.json`)
- XP para o próximo nível = `round(15 × nível^1,9 / 5) × 5`. Nível máximo da Fase 1 = 10.
- Ao subir de nível: +3 pontos de atributo, +5 HP base. Pontos de habilidade: 1 por nível por classe, o 1º só no Nv. 2.
- Atributos começam em 5: Força, Destreza, Resistência, Inteligência, Vitalidade, Espírito.
- HP máx = 60 + 5 × (nível − 1) + 8 × Vitalidade + itens. MP máx = 20 + 2 × Espírito.
- Dano = arma + 2 × atributo principal (Paladino Força; Ladino e Arqueiro Destreza; Mago Inteligência).
- Chance crítica = 5% + 0,2% × Destreza + itens. Dano crítico = 150% + itens. Esquiva = 0,2% × Destreza.
- Defesa física = Resistência + itens. Defesa mágica = 0,5 × Inteligência + itens.
- Dano médio = Dano × (1 + min(crit, 1) × (dano crítico − 1)).
- **Poder** = Dano médio × 2 + (Def. física + Def. mágica) × 1,5 + HP máx ÷ 5 + Esquiva% × 2 + Agilidade × 2. Testes: os heróis de exemplo de `config/herois-teste.json` precisam bater.
- Item: status principal = base do slot × multiplicador da raridade × (1 + 12% × (Nv. exigido − 1)). Artefato não cresce.
- Nível do item (até 10): +8% no status principal por nível. Refino R1–R5: +10% em todos os status por refino.
- HP perdido na missão = sorteio na faixa da missão × fator, com fator = poder recomendado ÷ Poder do herói, limitado entre 0,5 e 2. Regeneração de 5 HP/h continua durante a missão. Poção bebida sozinha quando o HP ficaria abaixo de 30%.
- Se o HP zerar, o herói **não morre**: volta ferido com 50% do espólio.
- Energia: máx. 60, +10 por hora. Gasta ao iniciar ou ao pôr na fila; tirar da fila devolve.
- Hora do mundo = hora UTC × 3600 ÷ 175 (igual à hora de Eorzea do FFXIV). Só ambientação por enquanto. Reset diário às 00:00 UTC. Timers de missão usam tempo real.

## Modelo de dados (proposta inicial; refine no Marco 3)
- `heroes`: dono (`user_id`), nome, avatar, classe atual, nível, XP, atributos (jsonb), ouro, crystal, HP/MP/energia + `*_updated_at`, `save_version`.
- `hero_classes`: nível e pontos de habilidade por classe; habilidades aprendidas e barra.
- `hero_items`: bolsa e equipados (item da config, nível do item, refino, trancado, slot equipado).
- `hero_materials`: materiais (não ocupam a bolsa).
- `mission_runs`: missão, posição na fila, `started_at`, `ends_at`, `seed`, status, resultado (jsonb).
- `journal`: diário das jornadas.
- RLS: cada jogador só **lê** as próprias linhas. **Escrita só por RPC/Edge Function**, nunca direto da tela.

## Marcos (um por vez; ao fim de cada um, mostre ao Nate o que dá para testar)
1. **Base**: monorepo, Vite + React, engine com Vitest, Supabase ligado via `.env.local`, login por e-mail, script das artes, deploy no Netlify.
2. **Engine + config**: tipos da config, fórmulas, missão (HP, loot, espólio), level up, com testes que batem com as planilhas.
3. **Servidor**: tabelas, RLS, funções `criar_heroi`, `iniciar_missao`, `coletar`, `fugir`, `usar_estalagem`; fila e pausa por HP baixo.
4. **Telas**: Missões → Personagem → Inventário → Bem-vindo de volta → Home, portando o visual dos mockups.
5. **Ponta a ponta**: criar herói → primeiros passos → missão → voltar → subir de nível → equipar → vender ao Comerciante.
6. Depois: Oficina, Mapa, Habilidades, Loja (Comerciante, depois Mercado entre jogadores).

## Checklist antes de dizer "pronto"
- `npm test` passando (engine).
- `npm run build` sem erro.
- A tela foi aberta em 1920×1080 e não tem rolagem.
- Nenhum número de balanceamento novo fora de `config/`.
- Nenhuma escrita direta da tela no banco.
