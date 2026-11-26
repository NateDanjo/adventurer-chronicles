# Regras do Adventurer Chronicles (valem para tudo)

> Nome: **Adventurer Chronicles** (decidido em 26/11/2026; antes Hero Chronicle e The Adventurer's Journal).

## O jogo
- RPG de fantasia **IDLE** de navegador. Projeto pessoal do Nate (Danjo). 1º motor; o Ninja Chronicles reaproveita depois.
- Loop: escolher atividade → iniciar timer → sair → voltar e ver o relatório. **O jogador não vê a luta.**
- Toda mecânica precisa mudar um número no relatório. Se não faz sentido num idle, não entra.
- Fase 1 = web no PC, caminho aberto pro celular (nada só no hover; áreas clicáveis ≥ 44 px; painéis em blocos).

## Layout (PC)
- Otimizado para 1920×1080 (área útil ~1920×950), **sempre sem rolagem**.
- Painéis e guias com tamanho fixo; trocar de guia não muda o quadro. Lista longa = paginação.
- Letra nunca pequena demais: se não cabe, separa em guias.
- Abas: Início, Personagem, Inventário, Missões, Oficina, Loja, Mapa, Habilidades.
- Barra de navegação fina no topo, abas centralizadas; à direita o ícone de jornada (sync) e as moedas (ouro, energia, Crystal).
- Faixa do herói (avatar + HP/MP) só em Missões, Personagem e Inventário.
- Cenário da região só na Home.
- Secundário vai em ⓘ ou atrás de ícone/janela (jornada, histórico, diário).
- Classes e ofícios são escolhidos por um botão "Mudar…" (janelinha), nunca em guias lado a lado.

## Texto na interface
- Pouco texto. O jogo é complexo nos sistemas, não nas palavras.
- Não explicar o óbvio ("todos começam fracos", "dá pra mudar depois", "4 peças").
- Número + ícone no lugar de frase ("+200 **XP**").
- Rótulo até 3 palavras; aviso até 1 linha; erro curto ("Nome em uso.").
- Regra se explica uma vez: no tutorial ou num ⓘ (abre com clique/toque).
- Sem instrução de uso ("clique para ver"). Tutorial: 1 frase curta por passo.
- Nada de texto descritivo de personagem/classe ("fica IA").
- Notas de design/proposta ficam nos docs, nunca no mockup.

## Símbolos e números
- Ouro = número + ícone da moeda, nunca "45 ouro". **XP** sempre em negrito.
- Sparkle (estrela de 4 pontas, lados curvos, `--spark` no CSS) no lugar de todo losango.
- Raridade: sempre 5 estrelas (cinza, verde, azul, roxo, dourado). Perigo: sempre 5 caveiras.
- Tempo: ampulheta dourada antes da duração. Sem "~": usar faixa ("60–80 XP").
- Comparação: antes → depois; ganho verde, perda vermelha, sem mudança "—".
- Barras: XP amarelo, HP vermelho, MP azul; rótulo em negrito na cor da barra.
- Loja: comprar = verde, vender = vermelho.

## Visual
- **UI escura**: pergaminho escuro, marrom + dourado, serifa (EB Garamond + Cinzel), estilo HUD de jogo LOTR (Refs/Ref que gostei). Nada de "cara de app moderno/IA".
- **Artes coloridas**: itens, cenários e avatares em Anime Fantasy luminoso (ver `arte.md`).
- Avatar sempre dentro do círculo dourado. Nada sobreposto à arte do personagem.
- Slots de equipamento fixos (96×118; mini 64×78), fundo na cor da raridade, estilo cartão do Genshin.
