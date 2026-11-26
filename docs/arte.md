# Direção de arte dos assets

UI é escura (ver `regras.md`). As artes (itens, cenários, avatares) são coloridas.

## Estilo
- Anime Fantasy Adventure: ilustração digital pictórica, luminosa, estilizada, com identidade própria. Nunca pixel art.
- A evolução aparece na construção, material, silhueta e acabamento, não só na cor. Itens iniciais modestos.
- Avatares fixos: masculino e feminino, viajantes encapuzados, rosto oculto, sem animação. Equipamento só como ícone (não aparece no avatar).

## Famílias visuais (só visual, sem restrição de classe)
| Família | Referência | Direção |
|---|---|---|
| DPS Melee | Ladino, Lutador | Tecido e couro, leve e ajustado, faixas, braçadeiras, pequenas placas |
| DPS Ranged | Arqueiro, Fuzileiro | Couro, casacos, capuzes/chapéus, bolsas e tiras |
| Tank | Paladino, Guerreiro | Armadura pesada, elmos, ombreiras, manoplas, placas |
| Mago | Healer, Mago, Mago Negro | Túnicas, mantos, bordados, runas, cristais; pouco metal |
- Sets universais (tecido, verde, couro básico) valem no início. Metálicos (ferro, aço, mithril) têm cara de Tank, mas material avançado pode aparecer leve em outras famílias.

## Padrão técnico
- Set = 5 peças (cabeça, peito, mãos, pernas, pés); armas e acessórios opcionais.
- 1 set por imagem. 6 peças = grade 3×2 de células 512×512 (1536×1024).
- PNG com transparência real ou fundo preto puro (#000). Sem degradê, halo ou sombra externa.
- Objeto isolado e centralizado, sem invadir outra célula; perspectiva, margem e luz consistentes.
- Legível em 48×48. Sem personagem, manequim, texto, moldura ou estrelas embutidas.

## Pastas
- `Arts/Organizado`: artes que o jogo usa (`npm run artes` converte para WebP). Não renomear a pasta.
- `Arts/Originais`: arquivos brutos/antigos. `Arts/Refs`: referências.
- Ícones: glifos brancos em fundo transparente, quadrados, usados com degradê via máscara CSS.
