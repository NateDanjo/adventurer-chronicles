# Hero Chronicle · Tela "Bem-vindo de volta" (passo 2 do checklist, aguardando aprovação do Nate)

Mockup: mockups/BemVindo-PC.html (autocontido e clicável). Feito em cima do CSS, das artes e dos ícones da Missões v2. Losangos trocados pelo sparkle (variável --spark).

## Quando abre (decidido pelo Nate em 26/11/2026)
- Ao voltar: abre a janela completa se terminou pelo menos uma jornada (missão ou rota) enquanto o jogador estava fora.
- Subiu de nível: o aviso aparece SEMPRE, também com o jogador jogando (sem ter saído). Nesse caso abre a versão compacta, só com a faixa do nível e os botões Aprender habilidade / Distribuir pontos / Continuar.

## Como funciona
- Janela central sobre a Home escurecida. Esc, × ou "Continuar" fecha.
- Cabeçalho (estilo Diário): medalhão do pergaminho, "BEM-VINDO DE VOLTA", tempo fora; à direita nome, classe · nível e avatar no círculo dourado.
- Faixa do nível (três estados):
  - Subiu de nível: medalhão "NÍVEL N"; a barra de XP enche e o medalhão vira o nível novo (um pulo por nível; "pular animação"). Depois: "Nv. 3 → Nv. 4 · +200 XP", chips do que liberou e "Próximo: Nv. 5 · ...". À direita, 3 cartões: +3 pontos de atributo, +1 ponto de habilidade, +5 HP máx (multiplica pelos níveis).
  - Voltou ferido (HP zerou): faixa avermelhada, "Voltou ferido · +35 XP · 50% do espólio", bloco "PODER 128 / 150".
  - Sem nível: só "+N XP".
- Colunas: JORNADAS (medalhão do tipo, ampulheta + duração, selo CONCLUÍDA / HP ZEROU, hora, +XP e ouro; aviso se o herói ficou parado, com ⓘ; Total), ESPÓLIO (cartões com raridade, ×N, Nv., sparkle de novo; linha vermelha do que ficou para trás) e HERÓI AGORA (HP, MP e Energia, motivos no ⓘ; poções usadas).
- Rodapé: Diário, Repetir; à direita Habilidades (N), Atributos (N, botão principal) ou Estalagem · 25 [moeda] se voltou ferido, e Continuar.
- Ao fechar sem gastar os pontos, selos pulsando na barra: Personagem "+3", Habilidades "+1", Inventário "novo".

## Em aberto
- Com 2 espaços de fila, a lista de Jornadas cabe 4–5 linhas; mais que isso, paginação.
