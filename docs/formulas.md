# Fórmulas (os números ficam em `config/ajustes.json`)

- XP para o próximo nível = `round(15 × nível^1,9 / 5) × 5`. Máx. Fase 1 = 10.
- Ao subir: +3 pontos de atributo, +5 HP base, +1 ponto de habilidade por classe (o 1º só no Nv. 2).
- Atributos começam em 5, nesta ordem: Força, Destreza, Resistência, Inteligência, Vitalidade, Espírito.
- HP máx = 60 + 5 × (nível − 1) + 8 × Vitalidade + itens. MP máx = 20 + 2 × Espírito.
- Dano = arma + 2 × atributo principal (Paladino Força; Ladino e Arqueiro Destreza; Mago Inteligência).
- Chance crítica = 5% + 0,2% × Destreza + itens. Dano crítico = 150% + itens. Esquiva = 0,2% × Destreza.
- Defesa física = Resistência + itens. Defesa mágica = 0,5 × Inteligência + itens.
- Dano médio = Dano × (1 + min(crit, 1) × (dano crítico − 1)).
- **Poder** = Dano médio × 2 + (Def. física + Def. mágica) × 1,5 + HP máx ÷ 5 + Esquiva% × 2 + Agilidade × 2. Os heróis de `config/herois-teste.json` precisam bater.
- Agilidade e Dano crítico vêm só de itens; Agilidade encurta um pouco as atividades (proposta).
- Item: status principal = base do slot × raridade (★1 1,0 · ★2 1,3 · ★3 1,7 · ★4 2,2 · ★5 3,0) × (1 + 12% × (Nv. exigido − 1)). Artefato não cresce.
- Status principal por slot: Arma = Dano; Secundária e armaduras = Def. física; Anel = Chance crítica; Amuleto = HP máx; Corpo = Def. mágica; Artefato = bônus de **XP**.
- Nível do item (até 10): +8% no status principal por nível (ouro + minério). Refino R1–R5: +10% em todos os status, consome 1 item igual + ouro.
- HP perdido = sorteio na faixa da missão × fator; fator = Poder recomendado ÷ Poder do herói, entre 0,5 e 2.
- Regeneração: 5 HP/h (inclusive em missão), MP +4/h (proposta). Poção automática se o HP ficaria abaixo de 30%.
- HP zerou: o herói **não morre**, volta ferido com 50% do espólio.
- Energia: máx. 60, +10/h. Gasta ao iniciar ou pôr na fila; tirar da fila devolve.
- Estalagem: cura HP e MP por 25 de ouro, só na cidade.
