# Hero Chronicle · Criar herói + Primeiros passos (passo 4 do checklist, aguardando aprovação do Nate)

v2 em 26/11/2026, refeita no PADRÃO dos mockups (pedido do Nate: "voltar pros nossos padrões").

Arquivo: mockups/Criar-Personagem-PC.html (autocontido e FUNCIONAL).
- Usa o mesmo CSS, ícones (glifos com máscara), moedas, Crystal, caveiras/ampulheta, manuscrito e artes da Habilidades-PC.html (que já contém o CSS da Missões e da Personagem). Avatares masculino/feminino das artes reais (Arts/Equipement/PNG).
- Mesmos componentes: barra de navegação com sync e moedas; faixa do herói (heroframe) nas Missões; tela de tipos + quadro + detalhe da Missões v2; cartão "who" + guias Equipamento/Atributos da Personagem v3; lista por nível + barra + detalhe da Habilidades v1; aviso no canto (toast) e janela (modal) iguais.
- Missões: as 12 da planilha (mesmos valores da Missões v2) + "Primeiro recado". Cripta e Covil aparecem como "Fora da Fase 1". Habilidades: as 10 de cada classe com os valores da Habilidades v1.
- TESTE 1× / 60× / 600× + Reiniciar. Atalhos: #criar, #missao, #nivel, #atributos, #habilidades, #fim, #livre.

## Tela de criação
- Barra de navegação só com a marca e "NOVO HERÓI · REGIÃO 1". Topo: passos 1 Aparência · 2 Nome · 3 Classe (medalhões; o Nome acende quando o nome é válido) e título "Novo herói / Criar herói".
- Esquerda (cartão "who"): retrato grande no anel dourado, botões Masculino / Feminino com mini retrato, campo do nome + botão de nome aleatório, "Onde começa" (Cidade 1 · zona segura, Região 1 · Perigo 1). Regra (proposta): 3 a 14 letras, sem espaços/números, nome único.
- Centro: guia "Classe" com 4 cartões 2×2 no estilo dos cartões de tipo de missão (topo colorido com glifo: Paladino dourado, Ladino vermelho, Arqueiro verde, Mago azul; Atributo principal, Dano físico/mágico, 1ª ativa). Selo "ESCOLHIDA".
- Direita (detalhe): topo na cor da classe com "Poder no Nv. 1"; Começa com (arma ★1 + 4 peças dos Trapos), 2 primeiras habilidades, Status no Nv. 1; botão "Começar a jornada".

## Primeiros passos (6 etapas, cerca de 10 min)
- Destaque escurece a tela e ilumina o lugar certo; cartão curto no estilo das janelas do jogo. Chip "Primeiros passos N/6" na barra de navegação (ao lado do sync) abre a lista; dá para pular a qualquer momento.
0. Boas-vindas (2 frases sobre o loop idle).
1. Missões → Cidade → "Primeiro recado" (1 min, grátis, sem risco, 15 XP + 10 ouro, só uma vez) → Iniciar.
2. Ícone de sync da barra → pop da jornada ("o herói continua com o jogo fechado").
3. Relatório abre sozinho: subiu para o Nv. 2 (+3 atributos, +1 habilidade, +5 HP; liberou Guarda noturna e Bosque do Sul) → "Distribuir pontos".
4. Personagem → Atributos: + com prévia antes → depois no painel do Poder e no detalhe; "Pôr tudo em [principal]"; Confirmar / Desfazer.
5. Habilidades: Aprender e Pôr na barra. ATENÇÃO (decisão de 26/11): o 1º ponto de habilidade só vem no Nv. 2, então no Nv. 2 o herói tem 1 ponto, não 2.
6. "Ver todas as missões" → escolher uma de verdade (Guarda noturna 8h para sair/dormir, ou Recados/Slimes) → Iniciar.
- Fim: janela "Primeiros passos concluídos" com a Bolsa do iniciante (Poção de Vida ×3, Ração de Viagem ×2, 50 ouro) e as telas liberadas.

## Telas liberando aos poucos (proposta)
Início e Missões desde o começo; Personagem ao subir de nível; Habilidades depois dos atributos; Inventário, Loja e Mapa no fim. Aba trancada mostra cadeado; com pontos livres, a aba ganha selo "+N".

## Em aberto
- Arte dos Trapos (o mockup usa as artes do First Set como provisórias).
- Valores da Bolsa do iniciante, regra do nome e a ordem de liberar as telas.
