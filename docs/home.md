# Hero Chronicle · Home v3 (PC): passo 3 do checklist

Feita em 26/11/2026 a partir do feedback do Nate sobre a v2. Aguardando aprovação.
Mockup: mockups/Home-PC.html (autocontido, com artes embutidas, FUNCIONAL, base no Missoes-PC.html).

## Feedback do Nate (26/11/2026)
- Muito texto e explicação demais: vale para a Home E para as outras telas. Regra: só nome + número; explicação vai para tooltip ⓘ ou some.
- O personagem fica EM CIMA, na faixa do cenário (onde estava o "Cidade 1"), com os status e o ícone de casa (estalagem); as informações ficam embaixo.
- Sem "Set do Andarilho" na Home.
- A cidade vai para a esquerda.

## Layout v3 (1920×950, sem rolagem)
- Faixa do cenário (190 px, Fantasy Forest): avatar no anel dourado, "Danjo", "LADINO · NÍVEL 3", selo PODER 128, barras XP/HP/MP com ⓘ, botões casa (estalagem 25 [moeda]) e frasco (poção ×5).
- Esquerda, CIDADE 1: arte do castelo (recorte do mapa, provisória), "Região 1 · Cidade 1 · ZONA SEGURA", 8 lugares em grade 2×4, só com ícone e nome (Estalagem, Comerciante, Mercado, Quadro, Academia, Ferreiro, Estábulo, Teleporte; cada um abre a tela certa) e o botão Abrir mapa.
- Meio, JORNADA: Diário e Quadro de missões no cabeçalho. Topo na cor do tipo com nome, tipo, tempo grande e caveiras. Barra + "termina às", caixas XP / Ouro / Espólio, Ver jornada e Fugir. Fila com a hora de início; espaço trancado mostra só "Nv. 5". Sem jornada: "Herói na cidade · Livre" + 4 missões com Iniciar. Fila pausada: "HP baixo. Cure ou continue." + Continuar.
- Direita: PRÓXIMO PASSO (1 em destaque + 2, só o nome e a ação) e NA SUA AUSÊNCIA ("12h fora", Ouro, Experiência, HP perdido, "Subiu para o Nv. 3", chips do espólio e o botão Relatório).

## Funcional
- Mesmo herói e mesmo motor das Missões; o XP entra e o herói sobe de nível. TESTE 1×/60×/600× e ESTADO Padrão / Sem jornada / Herói novo. Atalhos: #vazia, #novo, #pausada, #fila, #jornada, #historico.

## Em aberto
- O botão Relatório deve abrir a janela "Bem-vindo de volta" (BemVindo-PC.html), não o Diário.
- Arte própria da cidade (hoje é o recorte do mapa).
