# Bolao Copa 2026 - Deploy Railway

Esta pasta contem uma versao pronta para publicar no Railway.

## Estrutura

- `public/`: app estatico mantendo o mesmo padrao do `index.html` principal.
- `server.js`: servidor Node que entrega o app e expoe `/api/fifa-results`.
- `railway.toml`: configuracao de build/start para o Railway.
- `.env.example`: variaveis usadas em producao.

## Variaveis

Configure no Railway:

```env
FIFA_API_URL=https://api-copa-production.up.railway.app/api/matches
```

O Railway injeta `PORT` automaticamente.

## Deploy

1. Suba esta pasta para um repositorio GitHub ou configure o Railway para usar este diretorio como raiz do servico.
2. Crie um novo projeto no Railway.
3. Conecte o repositorio.
4. Em `Root Directory`, use `deploy-railway` se o repositorio tiver o projeto completo.
5. Confirme a variavel `FIFA_API_URL`.
6. Faça deploy.

## Rotas

- `/`: abre o bolao.
- `/api/fifa-results`: busca os resultados na Railway API e normaliza os placares dos 90 minutos.
- `/health`: healthcheck usado pelo Railway.

## Area administrativa

A tela `Admin` fica disponivel no deploy do Railway. Use:

```txt
login: alexmira
senha: alexcnpat
```

Na area `Resultados manuais`, cada jogo tem:

- campos para informar o placar dos 90 minutos;
- botao `Salvar`, que marca o jogo como correcao manual;
- botao `Usar API`, que libera o jogo para voltar a ser atualizado automaticamente.

Correcoes manuais ficam salvas no navegador e nao sao sobrescritas pela sincronizacao automatica da API.

## Regra dos placares

Somente placares dos 90 minutos entram na pontuacao. Se a API trouxer um jogo decidido em prorrogacao ou penaltis sem `home_regulation_score` e `away_regulation_score`, o servidor ignora esse jogo para nao pontuar com placar incorreto.
