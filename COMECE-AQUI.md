# Comece aqui, Nate 🗡️

## 1. Sua parte (uma vez só)
1. Instale o **Node.js** (versão LTS) e o **Git**.
2. Crie conta no **GitHub** e no **Supabase** (plano grátis).
3. No Supabase, crie um projeto chamado `hero-chronicle`. Região: São Paulo. Guarde a senha do banco num lugar seguro.
4. Abra esta pasta (`Desktop\RPG\hero-chronicle`) no Claude Code.

Não cole chaves nem senhas no chat. Quando o Claude Code pedir, ele vai criar o arquivo `.env.local` e te dizer onde colar.

## 2. Primeiro prompt (copie e cole no Claude Code)

```
Oi! Leia o CLAUDE.md e todos os arquivos de docs/ antes de começar.
Depois faça o Marco 1 (Base):
- git init + monorepo com npm workspaces (engine, web)
- engine/ em TypeScript puro com Vitest; já com um teste que lê config/herois-teste.json
- web/ com Vite + React + TypeScript + Zustand, uma tela vazia em 1920×1080 com a barra de navegação no estilo dos mockups (pegue o CSS de mockups/Missoes-PC.html)
- script em scripts/ que copia as artes de ../Arts para web/public/assets convertendo para WebP
- Supabase ligado pelo .env.local (me diga exatamente onde pegar a URL e a chave anon no painel) e login por e-mail funcionando
- me explique como publicar no Netlify
No fim, me diga em passos curtos como eu testo tudo isso.
```

## 3. Depois do Marco 1
Peça um marco por vez ("Faça o Marco 2"), na ordem do CLAUDE.md. Ao fim de cada um, teste e diga o que mudar.

## O que tem aqui
- `CLAUDE.md`: regras que o Claude Code lê sozinho toda vez.
- `docs/`: cópia dos docs do Projeto "RPG" do claude.ai (26/11/2026).
- `mockups/`: os HTML dos mockups (referência visual).
- `config/`: números das planilhas em JSON (Fase 1). Se mudar a planilha, peça para atualizar o JSON.
