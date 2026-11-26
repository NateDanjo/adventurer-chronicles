# Estado do projeto (atualizar ao fim de cada tarefa)

Última revisão: 26/11/2026.

## Design (mockups em `mockups/`, todos aguardando aprovação do Nate)
| Tela | Versão | Doc |
|---|---|---|
| Home | v3 | telas/home.md |
| Bem-vindo de volta | v3 | telas/bem-vindo.md |
| Criar herói + Primeiros passos | v2 | telas/primeiros-passos.md |
| Personagem | v3 | telas/personagem.md |
| Inventário | v1 | telas/inventario.md |
| Missões | v2 | telas/missoes.md |
| Oficina | v1.1 | telas/oficina.md |
| Loja | v2 | telas/loja.md |
| Mapa | v1 | telas/mapa.md |
| Habilidades | v1 | telas/habilidades.md |

## Código
- Marcos no `CLAUDE.md`. O que já foi feito: ver `git log`.
- 26/11: **Oficina** no jogo (Marco 6): engine (`oficina.ts`, `acoesOficina.ts`, save v2), `config/oficina.json`, tela, aviso de craft pronto e migração `20261126220000_oficina.sql`. Nome trocado para Adventurer Chronicles (título, login, barra).

## Checklist de design
- [x] Planilha de dados · Bem-vindo de volta · Home · Criar herói · Oficina (craft)
- [ ] Troca de classe na Personagem
- [ ] Sets: onde ver os sets e as peças
- [ ] Treinamento como missão (tipo Cidade)
- [ ] Pente fino de texto + sparkle em Personagem, Inventário, Missões, Loja, Mapa, Habilidades e Home
- [ ] Ícones finais (Arts/Organizado) e arte da Cidade 1
- Depois: versão celular, retenção (diárias, conquistas, ranking).

## Em aberto (decisões do Nate)
- Curva de XP até o Nv. 10 (hoje ~3 dias jogando): manter ou esticar.
- Herói começa de Trapos (falta arte) ou de Andarilho.
- Nome da Cidade 1 e das áreas; nome final do Crystal.
- Para que serve a hora do mundo além de ambientação.
- Materiais no topo: resumo ou some.
- Oficina: de onde vêm as receitas do Mestre (hoje ninguém tem; botão fica "Sem receita").
- Oficina: craft pronto com bolsa cheia entra mesmo assim (proposta); números de arco longo, cajado e espada de ferro copiados da adaga de ferro.

## Próximo passo
- Publicar o servidor com a Oficina: `npm run servidor:publicar` (sobe a migração nova e a função).
- Ajustar sets para 5 peças (bônus, Def. total e `config/itens.json`).
- Depois: aprovar as telas acima, uma por chat.
