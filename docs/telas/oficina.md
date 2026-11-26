# Oficina v1.1 · mockups/Oficina-PC.html
- Aba própria. Craft com timer numa fila própria (roda junto com a missão): 2 espaços, 3º pelo Passe (proposta).
- Ofícios: Ferreiro, Alquimista, Cozinheiro, Curtidor. Escolha pelo botão "Mudar ofício".
- Modelo híbrido: **Você** (ofício com nível próprio, ganha XP, sem taxa) ou **Mestre** (tem a receita, o NPC faz e cobra ouro, sem XP).
- Lista paginada (8): item, status, nível para equipar, materiais, tempo, quem faz.
- Proposta: mudar de ofício não muda a classe de combate.
- Receitas e números de exemplo estão no mockup e na planilha.

## No jogo (26/11/2026)
- Ações: `criar_item {receita, qtd, quem}` e `cancelar_craft {uid}`. Pagamento na hora; cancelar devolve tudo.
- Receitas da Fase 1 em `config/oficina.json`: Ferreiro (ferramentas, cobre, ferro, armas, anéis), Alquimista (poções), Cozinheiro (ração), Curtidor (couro curtido). Receitas do mockup sem efeito no jogo ainda ficaram de fora (poção média, tônico, peixe assado, ensopado, luvas, bolsa).
- Quantidade só para consumível/material (máx. 20 por pedido). Equipamento e ferramenta: 1.
- Ferramenta que o herói já tem (ou está na fila) não pode ser feita de novo.
- Falta: botão "Mercado" no material que falta (mercado ainda não existe).
