# Hero Chronicle · Escopo da Fase 1 (decidido em 26/11/2026)

Pedido do Nate: começar pequeno, só com o básico. Tudo o que é mais avançado continua anotado na planilha de dados (https://claude.ai/artifact/KEBL5Q64hRywVrjYxZUFyz), marcado como "Depois" na coluna Fase das guias Itens, Drops, Materiais e Monstros.

## Plataforma (decidido em 26/11/2026)
- Fase 1 = só web no desktop (PC). Celular fica para depois, mas o caminho fica aberto:
  - Toda a lógica do jogo (timer, missões, loot, cálculos) separada da tela, para a versão celular reaproveitar tudo e trocar só o layout.
  - Nada que dependa de hover para funcionar: o tooltip pode existir, mas a informação também tem que abrir com clique/toque.
  - Botões e áreas clicáveis com tamanho que caiba um dedo (44 px ou mais).
  - Painéis em blocos que possam virar telas empilhadas no celular (já é assim no layout atual).
- As telas de celular saem do escopo da Fase 1 (o passo 11 do checklist fica para depois).

## Motor (decidido em 26/11/2026)
- O Hero Chronicle é o PRIMEIRO motor (o código do Ninja Chronicles ainda não existe). O Ninja reaproveita o motor depois.
- Supabase DESDE O COMEÇO (Nate, 26/11/2026), no lugar do save local. Motivo principal: num idle, o relógio do PC pode ser adiantado para terminar missões; com o servidor, a hora que vale é a dele.
- Save (decidido pelo Claude, a pedido do Nate): dados do herói em tabelas no Supabase (herói, bolsa, missões em andamento, diário), com número de versão para converter saves antigos quando o formato mudar. Missão guarda só "começou às X, termina às Y" (hora do servidor); o resultado é calculado ao terminar.
- Todos os números (planilha de dados) num arquivo de configuração, para balancear sem mexer no código.

## Hora do mundo (Nate, 26/11/2026)
- O jogo tem um relógio próprio, igual para todos os jogadores do mundo, e mostra também a hora local do jogador (no caso do Nate, Brasília, GMT−3).
- Ritmo: IGUAL À HORA DE EORZEA DO FFXIV (decidido pelo Nate, só para ambientação). Mesma fórmula, então bate com o relógio do FFXIV: hora do mundo = hora UTC real × 3600 ÷ 175 (1 hora do mundo = 2 min 55 s reais; 1 dia do mundo = 70 min reais).
- Os timers das missões usam tempo real (missão de 1h dura 1h), sem relação com a hora do mundo.
- Reset diário: 00:00 UTC real (21:00 em Brasília), não a meia-noite do mundo.
- Com o ciclo de 70 min, todo jogador passa por dia e noite do mundo em qualquer horário real (resolve o problema do ritmo real).
- Para que serve (sugestões do Claude, aguardando o Nate): Fase 1 = só mostrar a hora + reset diário (energia/ração 3/dia/estoque do comerciante). Depois: dia/noite no cenário da Home; missões noturnas com bônus (Guarda noturna, Ladrão noturno), decidido pela hora em que a missão começa; eventos de mundo com hora marcada (ex.: "Lua de sangue"); estoque do Comerciante que muda por dia.

## Decisões antes de programar (Nate, 26/11/2026)
- Nível máximo da Fase 1 = 10 (o set de Ferro e as armas de ferro no Nv. 10 são o topo).
  - Consequências: 3ª ativa no Nv. 10 entra; 4ª ativa (Nv. 20) e Casa na Cidade (Nv. 15) ficam para Depois; 7 das 10 habilidades de cada classe na Fase 1 (Nv. 1, 1, 3, 5, 5, 8, 10).
  - Atenção: com a curva atual (15 × nível^1,9) o Nv. 10 sai em cerca de 3 dias jogando. Em aberto: esticar a curva ou manter.
- Craft EXISTE (passo 5 do checklist ainda precisa ser desenhado). Ferreiro fabrica os sets de Cobre e Ferro.
- Treinamento vira missão (proposta: tipo Cidade, junto com a "Aula na Academia").
- 1º ponto de habilidade só no Nv. 2. Total no Nv. 10 = 9 pontos por classe. O tutorial (Primeiros passos, etapa 5) precisa ser ajustado: no Nv. 2 o herói tem 1 ponto, não 2.

## Outras decisões
- Geleia real: vinculada (não vende). Peças do set do Vigia: 150 de ouro no NPC. As duas ficam para Depois.
- Equipamento genérico (serve para todas as classes) primeiro; sets de assinatura por classe (Paladino, Ladino, Mago, Arqueiro) vêm Depois.
- Armaduras genéricas só dão Defesa física; quem diferencia as classes são as armas e os atributos.

## Progressão de sets da Fase 1 (4 peças: Cabeça, Peito, Pernas, Pés; todas as classes)
1. Trapos (set pobre) · ★1 · Nv. 1 · inicial · sem bônus
2. Andarilho (iniciante) · ★2 · Nv. 2 · Guarda noturna / Comerciante (proposta) · 2 peças HP +5, 4 peças +5% XP
3. Aventureiro · ★2 · Nv. 4 · drop raro em Slimes e Lobos · HP +10 / +5% de ouro
4. Cobre · ★3 · Nv. 6 · Ferreiro (8 minérios de cobre + 40 ouro, proposta) · Defesa física +3 / −5% de HP perdido
5. Ferro · ★3 · Nv. 10 · Ferreiro (8 minérios de ferro + 120 ouro, proposta) · Defesa física +5 / −10% de HP perdido
- Defesa física total do set: 11 → 16 → 20 → 29 → 39.

## Armas por classe (3 degraus: Nv. 1 inicial → Nv. 6 → Nv. 10)
- Paladino: Espada velha → Espada de cobre → Espada de ferro (+ Escudo de madeira, Nv. 2)
- Ladino: Adaga velha → Adaga de cobre → Adaga de ferro
- Arqueiro: Arco curto → Arco de carvalho → Arco longo
- Mago: Cajado de aprendiz → Cajado de carvalho → Cajado de ferro
- Dano: 8 → 22 → 28. Acessórios: Anel de cobre (Nv. 6) e Anel de ferro (Nv. 10).

## Minérios
- Ordem do pior para o melhor: Cobre → Ferro → Aço → Prata (ou mithril, a decidir).
- Aço não é minerado: é liga feita no Ferreiro (ferro + carvão). Prata costuma ser para joias e armas contra mortos-vivos.
- Fase 1 só tem Cobre (Pedreira velha, 100%) e Ferro (Pedreira velha, 15%). Nível do item: Nv. 2–5 usa cobre, Nv. 6–10 usa ferro.

## Missões e drops da Fase 1
- Sem masmorras (Cripta e Covil ficam para Depois).
- Slimes do prado: Essência de slime (+ peças do Aventureiro, 1%). Lobos da orla: Pele de lobo (antes "Couro de lobo"; trocado também na planilha de missões) (+ Aventureiro, 3%). Guarda noturna: Moeda antiga, peças do Andarilho (4%), Escudo de madeira. Ninho goblin: Orelha de goblin. Coleta: cobre/ferro, erva, tora, peixe.
- Monstros da Fase 1: Slime verde, Slime azul, Ladrão noturno, Lobo cinzento, Goblin batedor, Goblin xamã.

## Em aberto
- Curva de XP até o Nv. 10 (manter cerca de 3 dias ou esticar).
- Hora do mundo: para que serve além da ambientação (sugestões acima).
- A arte pronta do First Set é do Andarilho, mas agora o herói começa de Trapos: precisa de arte de trapos ou o herói começa de Andarilho.
- Desenhar o craft (passo 5): receitas, onde fica (Ferreiro, Botanista → poção) e a tela.
