# Caixilhoaqui – Guia de Setup

## 1. Instalar dependências

```bash
cd Caixilhoaqui
npm install
```

## 2. Configurar Supabase

### 2a. Criar projeto no Supabase
1. Aceda a [supabase.com](https://supabase.com) e crie uma conta gratuita
2. Clique em **New project**
3. Dê um nome ao projeto (ex: `2ec`) e escolha uma password forte

### 2b. Criar a tabela `contacts`
1. No painel do Supabase, vá a **SQL Editor**
2. Cole o conteúdo do ficheiro `lib/supabase-schema.sql`
3. Clique em **Run**

### 2c. Obter as chaves de API
1. Vá a **Settings → API**
2. Copie:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **Publishable key** → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - **Secret key** → `SUPABASE_SECRET_KEY` (guarde em segredo!)

### 2d. Criar ficheiro `.env.local`
```bash
cp .env.local.example .env.local
```
Edite `.env.local` e preencha com os valores copiados.

### 2e. Autenticação da dashboard
Por agora a autenticação está **desativada**: `/dashboard` e `/api/admin/*` abrem sem login.

Para voltar a exigir login (credenciais verificadas no Supabase Auth, sessão em cookie assinado):

```bash
DASHBOARD_AUTH_ENABLED=true
DASHBOARD_AUTH_SECRET=um-segredo-longo-e-aleatorio
```

Os utilizadores criam-se no Supabase em **Authentication → Users**. Defina as mesmas variáveis na Vercel.

### 2f. Módulos de gestão (migração 002)
Depois de `lib/supabase-schema.sql`, execute também no **SQL Editor**:

```
lib/migrations/002_gestao.sql
```

Cria as tabelas de clientes, fornecedores, equipa, artigos/stock, orçamentos (+ linhas), obras, agenda,
faturação, recebimentos, despesas e definições, com numeração automática (`ORC-2027-0001`, `OBR-…`, `REG-…`),
triggers de stock e de estado das faturas, e a vista `job_financials` (margem por obra). Pode ser executada mais do que uma vez.

### 2g. Email (orçamentos)
```bash
RESEND_API_KEY=re_...
RESEND_FROM="Caixilhoaqui <orcamentos@caixilhoaqui.pt>"   # opcional; domínio verificado no Resend
```
Sem `RESEND_FROM` usa `onboarding@resend.dev` (só entrega para o email da conta Resend).

## 3. Iniciar em desenvolvimento

```bash
npm run dev
```
Aceda a [http://localhost:3000](http://localhost:3000)

## 4. Build para produção

```bash
npm run build
npm start
```

## 5. Deploy (recomendado: Vercel)

1. Faça push do projeto para o GitHub
2. Aceda a [vercel.com](https://vercel.com) e importe o repositório
3. Adicione as variáveis de ambiente (as mesmas do `.env.local`)
4. Clique em **Deploy**

---

## Gestão da empresa (`/dashboard`)

| Área | Rota | O que faz |
|------|------|-----------|
| Visão geral | `/dashboard` | Indicadores, alertas (pedidos por responder, faturas vencidas, obras atrasadas, stock baixo), agenda dos próximos 7 dias |
| Pedidos | `/dashboard/pedidos` | Pedidos do site; notas internas; converter em cliente; criar orçamento |
| Clientes | `/dashboard/clientes` | Ficha com orçamentos, obras, faturação, agenda e saldo em dívida |
| Orçamentos | `/dashboard/orcamentos` | Linhas com artigos do catálogo, desconto, IVA por linha, PDF gerado, envio por email, duplicar, converter em obra |
| Obras | `/dashboard/obras` | Estado, prioridade, prazos, responsável; despesas, material aplicado, faturação e margem |
| Agenda | `/dashboard/agenda` | Calendário mensal de medições, montagens, visitas e entregas, filtrável por membro da equipa |
| Artigos e stock | `/dashboard/stock` | Catálogo de materiais/serviços, entradas, saídas para obra, ajustes e alertas de stock mínimo |
| Fornecedores / Equipa | `/dashboard/fornecedores`, `/dashboard/equipa` | Cadastros de apoio |
| Faturação | `/dashboard/faturacao` | Registo interno de faturas/adiantamentos e recebimentos (a fatura legal é emitida em software certificado pela AT; guarda-se aqui o nº) |
| Despesas | `/dashboard/despesas` | Custos por categoria, IVA dedutível, associação a obras |
| Relatórios | `/dashboard/relatorios` | Faturado vs despesas por mês, IVA por trimestre, aceitação de orçamentos, margem por obra |
| Definições | `/dashboard/definicoes` | Dados da empresa, IBAN, validade e condições dos orçamentos |

### API interna
Todas as rotas em `/api/admin/*` exigem sessão da dashboard.

- `GET/POST /api/admin/{recurso}` e `GET/PATCH/DELETE /api/admin/{recurso}/{id}` — CRUD genérico com whitelist de campos
  (`lib/admin/resources.js`). Recursos: `clients, suppliers, team, products, stock_movements, jobs, events, invoices, payments, expenses, quotes (leitura), job_financials (leitura)`.
  Parâmetros de listagem: `q`, filtros por campo (`status=aceite|enviado`), `from`/`to`, `sort`/`dir`, `limit`/`offset`, `fields`.
- `POST /api/admin/quotes`, `PUT /api/admin/quotes/{id}` — orçamento + linhas, totais calculados no servidor
- `GET /api/admin/quotes/{id}/pdf`, `POST …/send`, `POST …/convert`, `POST …/duplicate`
- `POST /api/admin/contacts/{id}/convert` — pedido → cliente
- `GET /api/admin/stats`, `GET /api/admin/reports?year=2027`, `GET/PUT /api/admin/settings`

## Estrutura do projeto

```
Caixilhoaqui/
├── app/
│   ├── page.js              ← Landing page
│   ├── layout.js            ← Layout global + metadata SEO
│   ├── globals.css          ← Estilos globais + Tailwind
│   ├── api/
│   │   └── contacts/
│   │       └── route.js     ← API REST (GET, POST, PATCH)
│   └── dashboard/           ← Área de gestão (uma pasta por módulo)
├── components/
│   ├── Navbar.js
│   ├── Hero.js
│   ├── Services.js
│   ├── About.js
│   ├── CTA.js
│   ├── ContactForm.js
│   └── Footer.js
├── lib/
│   ├── supabase.js          ← Cliente Supabase
│   ├── supabase-schema.sql  ← Schema SQL base (contactos)
│   ├── migrations/          ← 002_gestao.sql (módulos de gestão)
│   └── admin/               ← API interna: recursos, orçamentos, PDF, email
├── components/admin/        ← UI da gestão (Shell, CrudPage, QuoteEditor, ...)
├── .env.local.example
├── package.json
├── tailwind.config.js
└── next.config.js
```

## URLs

| Rota | Descrição |
|------|-----------|
| `/` | Landing page pública |
| `/dashboard` | Gestão da empresa (ver tabela acima) |
| `/api/contacts` | API de contactos (GET / POST / PATCH) |
