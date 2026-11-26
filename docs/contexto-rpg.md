# Hero Chronicle (RPG idle de navegador): contexto mestre

Cópia do doc do Projeto "RPG" no claude.ai (26/11/2026). Projeto pessoal do Nate (Danjo), designer. Segundo jogo, separado do Ninja Chronicles, mas este é o PRIMEIRO motor (o Ninja reaproveita depois).

**É um jogo IDLE.** Toda mecânica ou status proposto precisa fazer sentido num idle (o jogador não vê a luta; o resultado aparece no relatório).

Escopo atual: ver `fase-1.md` (nível máx. 10, sem masmorras). Quando este doc e o `fase-1.md` discordarem, vale o `fase-1.md`.

## Nome
- "Hero Chronicle" (decidido em 24/11/2026). Sentido: "Crônica do Herói".

## Onde está tudo (pasta do Nate: C:\Users\Danjo\Desktop\RPG)
- `Arts/Equipement`: First Set, Hooded Rogue Traveler Pair (avatares), Old Sword, Sword. `Arts/Equipement/PNG`: recortes com fundo transparente (avatar-masculino, avatar-feminino, capuz, peitoral, calca, botas, espada, espada-velha).
- `Arts/Background`: Fantasy Forest (topo da Home), Fantasy Background.
- `Arts/Icons`: Coin, Energy, Stone, Health, Mana, Crystal (Currency) (placeholders). `Arts/Icons/PNG`: icon-coin-single (ícone de ouro), icon-coin, icon-health, icon-mana, icon-energy, icon-stone, icon-crystal; glyph-espada/arco/picareta/pergaminho/caveira (do Black Icons); glyph-tempo (ampulheta); manuscrito-simples. Falta o glyph-fuga (pegadas); nos mockups é SVG provisório.
- `Arts/Assets`: Black Icons (ícones brancos em fundo preto, usados com degradê via máscara CSS), Manuscripts.
- `Arts/Map/Cidade.jpg`: mapa ilustrado da Região 1 feito pelo Nate: ilha principal com o castelo murado (Cidade 1), vilas, torres e montanhas; ilha do oeste com caverna; ilha do sul com floresta; ilhota da torre a nordeste; pontes ligando as ilhas.
- `Refs`: FFXIV Market Place.png (ref do Mercado), AI HUD, Assets, Icons, Items, Items 2, Path of Idle, Scapelikes - Morndale, "Ref que gostei" 1 e 2 (UI estilo LOTR: pergaminho escuro, dourado, serifa).
- Combinado dos ícones finais: o Nate junta os ícones finais em `Arts/Icons/Final` com o mesmo nome do placeholder (ex.: glyph-defesa.png; glifo branco em fundo transparente, quadrado) e um script troca tudo de uma vez.

### Mockups (cópia em `mockups/` deste repositório; todos autocontidos e funcionais)
- Personagem-PC.html (v3): atalhos #melhorar, #refino, #trocar, #atributos.
- Inventario-PC.html (v1): #pecas, #consumivel, #contrato, #vender, #ampliar.
- Missoes-PC.html (v2): as missões terminam sozinhas, espólio entra, HP cai e regenera, fila anda, poção automática, pausa por HP baixo, fugir, estalagem, diário. Controle "TESTE 1× / 60× / 600×". Atalhos #hub, #quadro, #fila, #historico, #travada, #coleta. É a referência mais nova do painel do herói (HP/MP) e do ícone de jornada (sync).
- Loja-PC.html (v2, Market Board): #equip, #drops, #historico, #busca, #favoritos, #vender, #vendas, #comerciante, #npc-vender, #crystal, #jornada.
- Mapa-PC.html (v1): rota a pé com timer, cocheiro, teleporte e estalagem. Atalhos #cidade, #estalagem, #estabulo, #teleporte, #comerciante, #mercado, #quadro, #academia, #ferreiro, #bosque, #rota, #trancada, #ilha, #novo.
- Habilidades-PC.html (v1): aprender, subir de nível, pôr/tirar da barra, trocar com barra cheia, ordem, redistribuir, prévia que recalcula. Atalhos #ativa, #travada, #troca, #classes, #mp, #paladino, #profissoes. Tem o CSS do sparkle (--spark).
- Home-PC.html (v3), BemVindo-PC.html, Criar-Personagem-PC.html, Oficina-PC.html: ver os docs próprios.

### Planilhas no Claude (exportadas para `config/`)
- Balanceamento das missões: https://claude.ai/artifact/3wuVRq6A3kwJ13zFmpvmDk
- Dados do jogo (Níveis, Poder, Itens + Sets, Evolução, Drops, Materiais, Monstros, Ajustes): https://claude.ai/artifact/KEBL5Q64hRywVrjYxZUFyz

## Dados do jogo (planilha de 25/11/2026, aguardando aprovação do Nate; valores de exemplo)
- Nível máximo da Região 1: 20 (Fase 1: 10). XP para o próximo = 15 × nível^1,9 (arredondado de 5 em 5): Nv.1→2 = 15 XP (a primeira missão de 10 min já sobe).
- Ao subir de nível: +3 pontos de atributo, +1 ponto de habilidade (por classe; o 1º só no Nv. 2), +5 HP base. Liberações por nível: 2º espaço de passiva e da fila no Nv. 5, 3ª ativa no Nv. 10; áreas: Bosque Nv. 2, Orla Nv. 3, Pico Nv. 6.
- Atributos começam em 5. HP máx = 60 + 5 por nível + 8 por Vitalidade (+ itens) → Nv. 1 = 100. MP máx = 20 + 2 por Espírito → Nv. 1 = 30.
- Status: Dano = arma + 2 por ponto do atributo principal (Paladino Força, Ladino/Arqueiro Destreza, Mago Inteligência). Chance crítica = 5% + 0,2% por Destreza + itens. Dano crítico = 150% + itens. Esquiva = 0,2% por Destreza. Defesa física = Resistência + itens. Defesa mágica = 0,5 por Inteligência + itens. Dano médio já conta o crítico.
- PODER = Dano médio × 2 + (Defesa física + Defesa mágica) × 1,5 + HP máx ÷ 5 + Esquiva% × 2 + Agilidade × 2. Heróis de exemplo batem com o Poder recomendado: iniciante 87 (Slimes 80), Nv. 5 = 165 (Lobos 150), Nv. 8 = 252 (Ninho 250).
- Itens: status principal = base do slot × raridade (★1 1,0 · ★2 1,3 · ★3 1,7 · ★4 2,2 · ★5 3,0) × (1 + 12% por Nv. exigido acima de 1). Status principal por slot: Arma = Dano; Secundária, Cabeça, Peito, Pernas, Pés, Mãos = Defesa física; Anel = Chance crítica; Amuleto = HP máx; Corpo = Defesa mágica; Artefato = Bônus de XP (+2%, não cresce).
- Nível do item até 10: +8% no status principal por nível; custo em ouro 15 × (Nv−1)^1,5 + minério (cobre Nv. 2–5, ferro Nv. 6–10), multiplicado pela raridade (proposta). Refino R1–R5: +10% em todos os status por refino, consome 1 item igual + 50/100/200/400/800 de ouro.
- Monstros: no idle eles só definem o tipo de dano (físico/mágico) e o espólio.

## Conceito
- RPG de fantasia idle para navegador, para PC e celular (Fase 1: só PC).
- Loop: escolher atividade, iniciar o timer, sair, voltar e ver o relatório.
- Atividades: Treinamento (vira missão de Cidade), Caçada, Coleta, Contratos/missões. Missões simples usam artes de manuscrito.
- Jornada em andamento pode ser interrompida com "Fugir" (ícone de pegadas); fugir perde o espólio e a energia (proposta).
- Mundo: regiões com nível de perigo próprio (1 a 5, não escala com o jogador), mapa ilustrado navegado por cliques. Divisão por expansões, estilo Final Fantasy. Primeira cidade ainda sem nome ("Cidade 1", zona segura).
- Classes iniciais: Paladino, Mago, Ladino, Arqueiro.
- Recursos: XP, HP, MP. Moedas no topo: ouro, energia, materiais e Crystal (moeda premium).
- Navegação PC: Início, Personagem, Inventário, Missões, Oficina, Loja, Mapa, Habilidades.
- Atributos, nesta ordem: Força, Destreza, Resistência, Inteligência, Vitalidade, Espírito. Pontos livres (+3 por nível).
- Status de combate: Dano físico, Dano mágico, Defesa física, Defesa mágica, Chance crítica, Dano crítico, Esquiva, Agilidade. No idle: dano = mais abates/loot; defesa e esquiva = volta com mais HP; defesa mágica importa contra inimigos de dano mágico; crítico entra na média de dano; Agilidade reduz um pouco a duração das atividades (proposta). Dano crítico e Agilidade vêm só de equipamentos (proposta).
- Progresso: XP, bônus de XP, bônus de ouro, chance de drop, energia máx., espaço na bolsa.
- Equipamentos só como ícones (não aparecem no avatar). 12 slots + artefato: Arma, Arma secundária, Cabeça, Peito, Pernas, Pés, Mãos, Anel I, Anel II, Amuleto, Corpo I, Corpo II, e 1 Artefato.
- Raridade de 1 a 5 estrelas: cinza, verde, azul, roxo, dourado. Estrelas = raridade; sparkles = refino.
- Melhorar (janela central) e Trocar (gaveta à direita, 600 px, só itens do slot, ordenado por Poder, aviso vermelho se quebrar set) direto na tela.
- Sets com bônus por peças equipadas.
- Avatares fixos: masculino e feminino, viajantes encapuzados, rosto oculto, sem animação.

## Mapa (v1, aguardando aprovação)
- Viagem INSTANTÂNEA no começo, mas para liberar o teleporte até uma área nova o jogador precisa fazer uma quest OU pagar um cavalo/viajante.
- Área nova = "Não descoberta". Duas formas de chegar: Rota a pé (missão curta com timer, perigo, energia e XP ao chegar) ou Cocheiro (paga ouro, chega na hora, sem XP). Depois, viagem instantânea e grátis pela Pedra de Teleporte.
- Requisito (nível ou Poder) é trava dura também para descobrir. Áreas não descobertas ficam na névoa.
- Áreas da Região 1 (nomes provisórios): Cidade 1 (Recados, Aula na Academia, Guarda noturna), Prado do Moinho (Slimes do prado, Lago calmo), Pedreira Velha, Bosque do Sul (Bosque de ervas, Clareira do carvalho; Nv. 2), Orla Leste (Lobos; Nv. 3), Pico do Norte (Ninho goblin; Nv. 6), Torre do Vigia e Caverna do Oeste (Depois), Ilha da Torre (Expansão 2).
- Rotas de 10 min a 2h, 2–12 de energia, +10 a +150 XP; cocheiro de 30 a 300 ouro (exemplo).
- Vista da Cidade 1: 8 prédios: Estalagem (cura HP/MP por 25 ouro, só na cidade), Comerciante, Mercado, Quadro de Missões, Academia, Ferreiro, Estábulo (cocheiro) e Pedra de Teleporte.

## Habilidades (v1, aguardando aprovação)
- Regra de ouro: toda habilidade precisa mudar um número no relatório da missão. O jogador monta a barra antes de sair.
- LISTA QUE LIBERA POR NÍVEL (não árvore).
- Ativas: o herói usa sozinho na missão, da 1ª para a 4ª da barra, enquanto tiver MP. Sem MP, só ataque básico. Cada ativa tem custo de MP por uso, usos por hora e "quando usa" fixo.
- Passivas: valem sempre (algumas só em certos tipos de missão), sem custo.
- Barra: ativas 2 no Nv. 1, 3ª no Nv. 10 (4ª no Nv. 20, Depois); passivas 1 no Nv. 1, 2ª no Nv. 5.
- Pontos por classe; cada habilidade vai de Nv. 1 a Nv. 5, 1 ponto por nível. "Redistribuir" por 100 de ouro (proposta).
- 4 famílias: Combate (vermelho, mais abates/espólio), Sobrevivência (verde, menos HP perdido), Fortuna (dourado, ouro/XP/drop), Viagem (azul, missão mais curta).
- 10 habilidades por classe nos níveis 1, 1, 3, 5, 5, 8, 10, 12, 15, 20 (Fase 1 usa as 7 primeiras). Ladino: Golpe Furtivo, Mãos Leves, Passo Leve, Lâmina Envenenada, Faro de Tesouro, Atalho, Bandagem, Bomba de Fumaça, Saque Duplo, Dança das Lâminas. Paladino: Golpe de Escudo, Fé Inabalável, Cura Sagrada, Investida, Aura de Proteção, Juramento, Marcha Firme, Martelo da Justiça, Muralha, Julgamento. Mago: Bola de Fogo, Meditação, Barreira Arcana, Raio Congelante, Estudo, Portal, Transmutação, Escudo de Mana, Chuva de Meteoros, Tempestade Arcana. Arqueiro: Tiro Duplo, Olho de Águia, Rastreador, Armadilha, Caçador, Flecha Perfurante, Passo do Vento, Couro Fino, Chuva de Flechas, Tiro Certeiro. Os valores estão no mockup Habilidades-PC.html.
- Profissões de coleta (guia da tela de Habilidades): sobem sozinhas com a Coleta, sem pontos; bônus automáticos nos níveis 1/5/10/15/20.
- Tela sem a faixa do herói. Classe escolhida num botão "CLASSE · Ladino · Nv. 3 ▾" (não em guias lado a lado).

## Economia (DECIDIDO: caminho em duas etapas)
- ETAPA 1 (lançamento): tudo negociável entre jogadores por OURO no Mercado. Dinheiro real SÓ ENTRA: compra Crystal, que pode ser vendido no Mercado por ouro. Sem saque. Venda por dinheiro real só conveniência e visual, nunca poder direto. Taxa do Mercado 5–10% (exemplo 6%). Preço de venda para NPC = piso. Itens de masmorra/artefato podem ser "vinculados".
- ETAPA 2 (só se o jogo crescer): venda por R$ entre jogadores com regras duras (18+, documento, uma conta por CPF, taxa, prazo, serviço de pagamento, advogado/contador antes). O Mercado já é desenhado com espaço para isso.
- Missões iguais para todos os jogadores (mesmas tabelas de drop), para o mercado ter preço de referência. Energia limita a produção por conta.

## Loja (v2, aguardando aprovação)
- Mercado IGUAL ao Market Board do FFXIV: só anúncios de venda (sem ordem de compra), compra do LOTE INTEIRO, 10 espaços de venda por herói, taxa cobrada só de quem vende. Guias Comerciante / Mercado / Crystal.
- Comerciante (NPC, preço fixo): Poção de Vida 15, Poção de Mana 15, Ração de Viagem 30 (limite 3/dia), Picareta/Foice/Machado 120, Vara de pesca 150. Vender para o comerciante paga o piso.
- Crystal: pacotes de exemplo 50 = R$ 4,90 · 110 = R$ 9,90 · 300 = R$ 24,90 · 650 = R$ 49,90; usos: Passe do Viajante 30 dias, Alforje extra, Moldura dourada, Mudar nome.

## HP, MP, energia e cura (decidido)
- Regeneração de HP sempre, inclusive em missões: 5 HP/h base (+ equipamentos). MP: +4/h (proposta). O MP é gasto pelas ativas.
- Estalagem: cura HP e MP por 25 ouro, só com o herói na cidade.
- Poção de vida: 15 ouro, +40 HP; bebida sozinha quando o HP ficaria abaixo de 30%.
- Energia: máx 60, +10/h. Gasta ao iniciar ou pôr na fila; tirar da fila devolve.

## Missões (decidido)
- Toda missão é o mesmo "cartão": Tipo, Duração, Perigo (1–5 caveiras), Requisito (nível, Poder mínimo ou ferramenta), Energia, Dano (faixa de HP), Recompensas (XP e ouro em faixa) e Tabela de drop.
- Tipos: Cidade (sem risco), Caçada, Coleta (exige ferramenta, dá materiais e XP da profissão), Masmorra (Depois).
- Durações de 10 min a 12h.
- Dano = faixa × fator (Poder recomendado ÷ Poder do herói, entre 0,5× e 2×) − regeneração.
- Se o HP zerar, o herói não morre: volta ferido com 50% do espólio.
- Requisitos são trava dura.
- Profissões de coleta com nível próprio, estilo FFXIV.
- Fila: 1 missão no começo, 2º espaço no Nv. 5. "Pausar com HP abaixo de X%" (padrão 30%); quando pausa, aparece "Continuar".
- Recompensa coletada automaticamente ao terminar, com aviso no canto + Relatório.
- Diário: últimas 24h ou 30 missões. Resultados: concluída, HP zerou, fugiu.

## Tela de Missões (v2)
- Faixa do herói num painel com moldura (avatar, nome + classe, barras HP e MP com ⓘ, estalagem e poção).
- Jornada fora da tela: ícone de sync na barra de navegação (gira quando há missão, tempo restante, "+N" da fila; "Fila pausada" em vermelho). Clicar abre o painel da jornada.
- Tela 1 (tipos): 4 cartões grandes Cidade / Caçada / Coleta / Masmorra. "Abrir sempre nesta tela".
- Tela 2 (quadro): guias por tipo, lista com Tempo, Perigo, Energia e Recompensa; detalhe à direita com Previsão para você e botão Iniciar / Adicionar à fila / Fila cheia / Falta energia / Requer...

## Inventário (v1)
- Grade fixa 9×4 de slots 96×118: 20 abertos, o resto trancado ("+8" abre Ampliar). Guias Tudo / Equipamentos / Consumíveis / Missão; filtro por peça na guia Equipamentos.
- Ordenar: Raridade / Recentes / Tipo. Vender vários. Itens trancados não vendem.
- Bolsa cheia: o espólio que não couber fica para trás (proposta).
- Materiais ficam como moeda e não ocupam a bolsa (proposta). Equipados não aparecem na bolsa.

## Regras de layout (PC)
- 1920×1080 (área útil ~1920×950), sempre SEM rolagem.
- Painéis e guias com tamanho fixo; listas longas com paginação.
- Letras não podem ficar pequenas; se não couber, mais guias.
- Slots de equipamento 96×118; mini cartão 64×78 em listas.
- Informação secundária em tooltip (ⓘ, abre também com clique); o que não é o foco fica atrás de ícone/janela.

## Direção visual
- Pergaminho escuro, marrom escuro + dourado, serifa (EB Garamond + Cinzel), inspirada nas "Ref que gostei" (UI estilo LOTR). Nada de cara "moderna/IA".
- Barra de navegação fina no topo, abas centralizadas com sparkle dourado na ativa; à direita jornada (sync) e moedas.
- Cenário da região só na Home.
- Sem texto descritivo do personagem.
- Blocos separados (painéis próprios), alinhados. Nada sobreposto à arte do personagem.
- Ícones: glifos do Black Icons com degradê colorido (máscara CSS).
- Comprar = verde, vender = vermelho.

## Regras de texto/UI
- SPARKLE no lugar de todos os losangos: estrela de 4 pontas, mais pontuda e com os lados curvos. No CSS: clip-path com polígono de superelipse (expoente 2,4) na variável --spark.
- Ouro sempre com o ícone da moeda: "45 [moeda]", nunca "45 ouro". XP escrito "XP", em negrito.
- Barras de XP, HP e MP: rótulo antes da barra, em negrito e na cor da barra; degradê com brilho leve (XP amarelo, HP vermelho, MP azul).
- Nada de "~": usar faixa, ex. "60–80 XP".
- Comparações: antes → depois, ganho em verde, perda em vermelho, sem mudança com "—".
- Perigo: sempre 5 caveiras; ativas em cinza (1 a 3) ou vermelho (4 e 5).
- Tempo: ampulheta dourada antes da duração. Estrelas: sempre 5.
- Fugir: glifo de pegadas em degradê laranja + "Fugir".
- Nota técnica: em ícones recortados por máscara CSS, a sombra vai num wrapper por fora (filter), senão a máscara corta a sombra.
- Ver também `regras-texto.md` (pouco texto em todas as telas).

## Checklist do Nate (ordem combinada)
1. [x] Planilha de dados do jogo.
2. [x] Bem-vindo de volta (desenhado, aguardando aprovação).
3. [x] Home v3 (desenhada, aguardando aprovação).
4. [x] Criar personagem + primeiros passos (desenhado, aguardando aprovação).
5. [x] Craft / Oficina (desenhada, aguardando aprovação).
6. [ ] Troca de classe na Personagem.
7. [ ] Sets: onde ver os sets e as peças.
8. [ ] Treinamento como missão.
9. [ ] Sparkle e faixa do herói iguais em todas as telas.
10. [ ] Protótipo jogável de ponta a ponta (é o objetivo deste repositório).
11. [ ] Versões celular (Depois).
12. [ ] Ícones finais e arte da cidade.
13. [ ] Retenção (depois): diárias, conquistas, ranking.
