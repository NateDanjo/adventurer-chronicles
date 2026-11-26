# Escopo da Fase 1 (decidido em 26/11/2026)

Começar pequeno. O que é avançado fica na planilha de dados marcado "Depois".
Planilha: https://claude.ai/artifact/KEBL5Q64hRywVrjYxZUFyz · Missões: https://claude.ai/artifact/3wuVRq6A3kwJ13zFmpvmDk

## Técnica
- Só web no PC. Supabase desde o começo (o servidor manda na hora).
- Save em tabelas com `save_version`; missão guarda só início, fim e semente.
- Todos os números em `config/*.json`.

## Conteúdo
- Nível máximo 10. 1º ponto de habilidade no Nv. 2 (9 pontos por classe no Nv. 10). 7 habilidades por classe (Nv. 1, 1, 3, 5, 5, 8, 10); 3ª ativa no Nv. 10.
- Sem masmorras (Cripta e Covil = Depois). Treinamento vira missão de Cidade.
- Craft existe (Oficina): Ferreiro, Alquimista, Cozinheiro, Curtidor.
- Equipamento genérico para todas as classes; sets de assinatura por classe = Depois. Armaduras genéricas só dão Defesa física; classes se diferenciam por armas e atributos.

## Sets (5 peças: Cabeça, Peito, Mãos, Pernas, Pés)
1. Trapos · ★1 · Nv. 1 · inicial · sem bônus
2. Andarilho · ★2 · Nv. 2 · Guarda noturna / Comerciante · bônus de HP e +5% **XP**
3. Aventureiro · ★2 · Nv. 4 · drop raro em Slimes e Lobos · HP +10 / +5% ouro
4. Cobre · ★3 · Nv. 6 · Ferreiro · Def. física +3 / −5% HP perdido
5. Ferro · ★3 · Nv. 10 · Ferreiro · Def. física +5 / −10% HP perdido
- Mudou de 4 para 5 peças em 26/11/2026: falta ajustar bônus por peça, Def. total e config.

## Armas (Nv. 1 → 6 → 10; dano 8 → 22 → 28)
- Paladino: Espada velha → de cobre → de ferro (+ Escudo de madeira, Nv. 2)
- Ladino: Adaga velha → de cobre → de ferro
- Arqueiro: Arco curto → de carvalho → longo
- Mago: Cajado de aprendiz → de carvalho → de ferro
- Acessórios: Anel de cobre (Nv. 6), Anel de ferro (Nv. 10).

## Minérios e drops
- Cobre (Pedreira velha, 100%) e Ferro (15%). Nível do item 2–5 usa cobre, 6–10 usa ferro. Aço (liga) e Prata/Mithril = Depois.
- Slimes: Essência de slime (+ Aventureiro 1%). Lobos: Pele de lobo (+ Aventureiro 3%). Guarda noturna: Moeda antiga, Andarilho (4%), Escudo de madeira. Ninho goblin: Orelha de goblin. Coleta: cobre/ferro, erva, tora, peixe.
- Monstros: Slime verde e azul, Ladrão noturno, Lobo cinzento, Goblin batedor e xamã.
- Geleia real = vinculada; peças do Vigia = 150 de ouro (as duas são "Depois").

## Hora do mundo
- Igual à hora de Eorzea (FFXIV): hora UTC × 3600 ÷ 175. Só ambientação. Mostra também a hora local.
- Reset diário 00:00 UTC (21:00 Brasília). Timers de missão em tempo real.
