# Deploy Vercel - Bolao Copa 2026

## Como fazer deploy

### Opcao 1: CLI (recomendado)

```bash
# Instalar Vercel CLI uma vez
npm i -g vercel

# Dentro desta pasta, rode:
vercel
```

Siga o assistente. Na primeira vez ele pede login e cria o projeto.

### Opcao 2: Dashboard

1. Va ate https://vercel.com/new
2. Importe esta pasta como projeto
3. Framework: **Other**
4. Build Command: (deixe vazio)
5. Output Directory: (deixe vazio)
6. Deploy

### Opcao 3: Arrastar (mais facil)

1. Va ate https://vercel.com/new?template=static
2. Arraste a pasta `deploy-vercel/` inteira

### Configurar env vars

No dashboard Vercel, va em Settings > Environment Variables:

```
FIFA_API_URL = https://api-copa-production.up.railway.app/api/matches
```

---

## Estrutura

```
index.html          → site
src/                → CSS, JS, dados
api/fifa-results.js → funcao Vercel que busca placares
vercel.json         → config de rotas e build
```

A funcao `api/fifa-results.js` serve como proxy para a API Railway,
evitando problemas de CORS e normalizando placares para 90 minutos.

O endpoint fica em: `https://seu-app.vercel.app/api/fifa-results`
