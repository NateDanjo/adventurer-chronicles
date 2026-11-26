# Comece aqui, Nate ⚔️

## Rodar o jogo no seu PC (modo local)
1. Na pasta `adventurer-chronicles`, rode `npm run dev`.
2. Abra `http://localhost:3000/?local`.
3. Barra **TESTE**: `1× / 60× / 600×` acelera, `+1h` e `+8h` pulam o tempo, `↺` apaga o herói local.

Servidor de verdade recebendo as ações novas: `npm run servidor:publicar`.

## Prompt-modelo para um chat novo (gasta pouco token)
Copie, troque o que está entre < >:

```
Tarefa: <o que fazer, 1-2 frases>
Tela: <missoes | loja | home | ... ou "nenhuma">
Leia só: docs/regras.md, docs/estado.md e docs/telas/<tela>.md.
No fim: atualize docs/estado.md e faça commit.
```

## Dicas para economizar
- Um assunto por chat. Chat muito longo = abra outro com o prompt-modelo.
- Não precisa pedir print: abra o mockup ou o jogo no navegador.
- Mudou uma regra? Peça "atualize docs/regras.md". Assim ela vale pra todo chat.

## Onde fica cada coisa
- `docs/`: regras e decisões (única fonte de verdade).
- `mockups/`: HTML das telas (abra no navegador). Prints ficam em `..\Design\Prints`.
- `config/`: números do jogo. Mudou a planilha, peça para atualizar o JSON.
