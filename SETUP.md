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

### 2e. Configurar login da dashboard
Defina também as credenciais simples para aceder a `/dashboard`:

```bash
DASHBOARD_USERNAME=admin
DASHBOARD_PASSWORD=uma-password-forte
DASHBOARD_AUTH_SECRET=um-segredo-longo-e-aleatorio
```

Use valores fortes em produção e adicione as mesmas variáveis no painel da Vercel.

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
│   └── dashboard/
│       └── page.js          ← Dashboard de gestão de contactos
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
│   └── supabase-schema.sql  ← Schema SQL para executar no Supabase
├── .env.local.example
├── package.json
├── tailwind.config.js
└── next.config.js
```

## URLs

| Rota | Descrição |
|------|-----------|
| `/` | Landing page pública |
| `/dashboard` | Dashboard de gestão de contactos |
| `/api/contacts` | API de contactos (GET / POST / PATCH) |
