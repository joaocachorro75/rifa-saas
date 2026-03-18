# 🎫 RifaFácil - SaaS de Rifas Online

Sistema completo para criação e gestão de rifas online.

## ✨ Funcionalidades

### Públicas
- Ver rifas ativas
- Comprar bilhetes online
- Ver ganhadores de sorteios anteriores

### Organizadores
- Criar rifas com múltiplos prêmios
- Dashboard de vendas
- Realizar sorteio automático
- Ver relatórios

### Sistema
- Sorteio transparente e automático
- Autenticação JWT
- Banco SQLite (leve e rápido)

## 🚀 Deploy

### EasyPanel

1. Criar novo container
2. Conectar repositório: `https://github.com/joaocachorro75/rifa-saas`
3. Variáveis de ambiente:
   - `JWT_SECRET=sua-chave-secreta`
   - `PORT=3000`
4. Deploy!

### Variáveis de Ambiente

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `JWT_SECRET` | Chave para tokens JWT | `rifa-saas-secret-2026` |
| `PORT` | Porta do servidor | `3000` |

## 🛠️ Desenvolvimento Local

```bash
# Clone
git clone https://github.com/joaocachorro75/rifa-saas.git
cd rifa-saas

# Instale dependências
npm install
cd client && npm install && cd ..

# Rode em desenvolvimento
npm run dev

# Build para produção
npm run build

# Inicie em produção
npm start
```

## 📁 Estrutura

```
rifa-saas/
├── client/          # Frontend React
│   ├── src/
│   │   ├── pages/   # Páginas
│   │   ├── App.tsx  # Componente principal
│   │   └── main.tsx # Entry point
│   └── dist/        # Build de produção
├── server/          # Backend Node.js
│   └── index.js     # Servidor Express
├── package.json
└── Dockerfile
```

## 🔐 Autenticação

- Registro: `POST /api/auth/register`
- Login: `POST /api/auth/login`
- Header: `Authorization: Bearer <token>`

## 📊 API Endpoints

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/rifas` | Lista rifas ativas |
| GET | `/api/rifas/:id` | Detalhes da rifa |
| POST | `/api/rifas` | Criar rifa (auth) |
| POST | `/api/tickets/buy` | Comprar bilhetes |
| POST | `/api/rifas/:id/draw` | Realizar sorteio |

---

Desenvolvido por **To-Ligado.com** 🚀
