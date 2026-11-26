# Hero Chronicle · Oficina (craft) · v1.1 desenhada em 26/11/2026, aguardando aprovação do Nate

Passo 5 do checklist. Mockup: mockups/Oficina-PC.html (autocontido e FUNCIONAL: mudar ofício, criar, pôr na fila, cancelar devolve tudo, fila anda sozinha, ofício ganha XP e sobe de nível, itens entram na bolsa; controle "TESTE 1× / 60× / 600×"). Atalhos na URL: #oficio, #mestre, #trancada, #falta, #alquimista, #cozinheiro, #curtidor, #fila, #pronto.

## Decidido pelo Nate (26/11/2026)
- Oficina é uma ABA NOVA na barra: Início, Personagem, Inventário, Missões, Oficina, Loja, Mapa, Habilidades.
- Craft com timer, numa FILA PRÓPRIA que roda junto com a missão (não ocupa a fila das missões).
- 4 ofícios na Fase 1: Ferreiro, Alquimista, Cozinheiro, Curtidor.
- Modelo híbrido (ideia do Nate):
  - "Você": o ofício tem nível próprio (estilo FFXIV), sobe criando; as receitas liberam pelo nível do ofício; sem taxa; ganha XP do ofício.
  - "Mestre": se o herói tem a RECEITA (pergaminho; drop/Comerciante/Mercado), o crafter NPC faz por ele cobrando uma taxa em ouro; sem XP de ofício.
- Ofícios NÃO ficam em guias lado a lado (atrapalha a escolha e cresce demais, mesmo problema das classes). Escolhe-se o ofício num botão "Mudar ofício", como o botão de classe da tela de Habilidades.

## Como ficou a tela (PC, sem faixa do herói)
- Topo do painel esquerdo: botão "OFÍCIO · Ferreiro · Nv. 4 ▾" que abre a janelinha "Mudar ofício" (grade de 2 colunas: ícone, nome, nível e XP; ponto verde se tem item na fila). Escolher o ofício troca a lista de receitas. Ao lado: barra de XP do ofício + ⓘ (abre com clique) e, no Ferreiro, filtros por categoria (Todas / Armadura / Armas / Acessórios / Ferramentas).
- Proposta: mudar o ofício na Oficina NÃO troca a classe de combate do herói (a missão em andamento continua).
- Lista paginada (8 por página): ícone, nome, status/efeito, "Equipar" (nível do item, vermelho se o herói não alcança), materiais (ícone + qtd., vermelho se falta), tempo (ampulheta), "Quem faz" (VOCÊ / MESTRE; trancada mostra cadeado + "Ferreiro Nv. 8").
- Embaixo: "Fila da oficina · 1/2": 2 espaços + 3º trancado (Passe do Viajante, proposta). Cada espaço: item, barra, tempo, quem faz e ×.
- Detalhe à direita: topo na cor da raridade/tipo (status principal ou efeito, "Na bolsa N"); "Quem faz" com 2 botões (Você +XP / Mestre Taxa X); Materiais (precisa / tem, botão "Mercado" se faltar); Ouro (+ taxa); Quantidade (− + Máx, só consumíveis/materiais); Tempo; "Ao equipar" (antes → depois e nível para equipar); botão Criar / Pôr na fila / Falta material / Falta ouro / Fila cheia / "Ferreiro Nv. X ou receita".
- Ao terminar: aviso no canto ("Anel de cobre pronto · +18 XP Ferreiro", e o nível novo do ofício).

## Receitas (valores de exemplo)
- Ferreiro: Picareta, Machado (Nv. 1), Foice (Nv. 2) · Anel de cobre (Nv. 3) · Elmo/Botas de cobre (Nv. 3), Grevas (Nv. 4), Peitoral (Nv. 5): 8 cobre + 40 ouro, 30 min · Adaga/Espada de cobre (Nv. 4), Arco/Cajado de carvalho (Nv. 5) · set de Ferro (Nv. 8–10): 8 ferro + 120 ouro, 1h · Anel de ferro (Nv. 9) · Adaga de ferro (Nv. 10).
- Alquimista: Poção de Vida (2 ervas, 5 min), Poção de Mana (2 essência de slime + 1 erva), Poção de Vida média (Nv. 5, +80 HP), Tônico de viagem (Nv. 7, −10% duração).
- Cozinheiro: Ração de Viagem (2 peixes, +5 energia), Peixe assado (Nv. 2, +5 HP/h por 4h), Ensopado do lago (Nv. 4, +12 energia).
- Curtidor: Couro curtido (3 peles de lobo), Luvas de couro (Nv. 2, Mãos, Def. 3), Bolsa de couro (Nv. 5, +8 espaços; alternativa à compra de 2.000 ouro).
- XP do ofício por nível (proposta): 40, 70, 100, 140, 190, 250, 320, 400, 500 até o Nv. 10. Taxa do Mestre ≈ custo em ouro da receita (proposta).

## Propostas em aberto
- Mudar de ofício não mexe na classe de combate (ver acima).
- 3º espaço da fila pelo Passe do Viajante.
- Receitas como item (pergaminho) vendável no Mercado; quais vêm de drop e quais do Comerciante.
- Arco/Cajado de carvalho no Ferreiro (sem ofício de Carpinteiro na Fase 1).
- Ícone na barra de navegação para a fila da oficina (hoje só a jornada tem o sync).
