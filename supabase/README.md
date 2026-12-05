# Supabase Backend - QR Entrega

Este diretório contém as migrations SQL e Edge Functions para o backend do projeto.

## 📁 Estrutura

```
supabase/
├── migrations/           # SQL migrations (executar em ordem)
│   ├── 001_create_user_addresses.sql
│   ├── 002_create_deliveries.sql
│   ├── 003_create_delivery_events.sql
│   ├── 004_create_push_subscriptions.sql
│   └── 005_create_storage_bucket.sql
└── functions/           # Edge Functions (Deno/TypeScript)
    ├── health/          # Keep-alive endpoint
    └── notify-delivery-update/  # Notificações Web Push + WhatsApp
```

---

## 🚀 Setup Inicial

### 1. Criar Projeto no Supabase

1. Acesse https://supabase.com e faça login
2. Clique em "New Project"
3. Escolha organização e nome do projeto
4. Defina Database Password (guarde com segurança!)
5. Escolha região (South America - São Paulo recomendado)
6. Aguarde ~2 minutos até o projeto estar pronto

### 2. Obter Credenciais

No dashboard do projeto, vá em **Settings > API Keys**:

#### ⚠️ IMPORTANTE: Use as Novas Chaves!

A Supabase está depreciando as chaves antigas (`anon` e `service_role`) em **janeiro de 2027**.

1. Na aba **"Publishable and secret API keys"**:
   - Se você ver um botão **"Create new API keys"**, clique nele
   - Isso adiciona as novas chaves ao lado das antigas (ambas funcionam simultaneamente)

2. Copie as **NOVAS chaves** (não as antigas):
   - **Project URL**: `https://seu-projeto.supabase.co`
   - **Publishable key (default)**: `sb_publishable_xxx...` ← Use esta (substitui a "anon")
   - **Secret key (default)**: `sb_secret_xxx...` ← Use esta no backend (substitui "service_role")

**NÃO use** `anon` nem `service_role` em código novo!

Adicione no arquivo `.env.local` do projeto:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxx...
```

**Leitura adicional:**
- [Migrating to new API keys](https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys)

---

## 🗄️ Executar Migrations

### Opção A: Via Dashboard Web (Recomendado para MVP)

1. No dashboard, vá em **SQL Editor**
2. Abra cada arquivo SQL em ordem (`001` → `002` → `003` → `004` → `005`)
3. Copie o conteúdo e cole no editor
4. Clique em **Run** (canto inferior direito)
5. Verifique se executou sem erros
6. Repita para todas as migrations

### Opção B: Via Supabase CLI (Avançado)

```bash
# Instalar CLI
npm install -g supabase

# Login
supabase login

# Link ao projeto
supabase link --project-ref seu-project-ref

# Executar migrations
supabase db push
```

---

## 🪣 Configurar Storage Bucket

**IMPORTANTE:** O bucket deve ser criado **manualmente no dashboard** antes de executar a migration 005.

### Passo a Passo:

1. No dashboard Supabase, vá em **Storage** (menu lateral)
2. Clique no botão **"New bucket"**
3. Configure:
   - **Name:** `delivery-photos`
   - **Public bucket:** ✅ **SIM** (habilitar toggle)
   - **File size limit:** `5` MB
   - **Allowed MIME types:** `image/jpeg, image/png, image/webp`
4. Clique em **"Create bucket"**
5. **Agora sim**, execute a migration `005_create_storage_bucket.sql` no SQL Editor
   - Esta migration cria apenas as **policies de acesso** (não o bucket em si)

### Verificação:

Após executar a migration 005, verifique as policies em **Storage > Policies**:
- ✅ Public can view delivery photos (SELECT)
- ✅ Authenticated users can upload delivery photos (INSERT)
- ✅ Anyone can upload with valid delivery path (INSERT)
- ✅ Users can delete own delivery photos (DELETE)

---

## ⚡ Deploy das Edge Functions

### 1. Instalar Supabase CLI

```bash
npm install -g supabase
supabase login
```

### 2. Link ao Projeto

```bash
cd c:\projetos\QR-rastro
supabase link --project-ref SEU_PROJECT_REF
```

Encontre `SEU_PROJECT_REF` em **Settings > General > Reference ID**

### 3. Configurar Secrets

As Edge Functions precisam de variáveis de ambiente. Configure via CLI:

```bash
# VAPID Keys (gerar primeiro - ver próxima seção)
supabase secrets set VAPID_PUBLIC_KEY=BDxxx...
supabase secrets set VAPID_PRIVATE_KEY=abc123...
supabase secrets set VAPID_SUBJECT=mailto:fabricadedesafios.tv@gmail.com

# Whapi.Cloud Token (ver seção Whapi.Cloud)
supabase secrets set WHAPI_TOKEN=seu-token-whapi

# App URL (URL do frontend em produção)
supabase secrets set APP_URL=https://seu-dominio.com
```

**Observação sobre as novas chaves Supabase:**

As Edge Functions leem automaticamente as chaves do ambiente via:
- `SUPABASE_PUBLISHABLE_KEYS` (JSON: `{"default": "sb_publishable_xxx"}`)
- `SUPABASE_SECRET_KEYS` (JSON: `{"default": "sb_secret_xxx"}`)

Essas variáveis são criadas **automaticamente** pelo Supabase quando você gera as novas chaves no dashboard. Você NÃO precisa configurá-las manualmente.

As funções leem assim:
```typescript
const publishableKeys = JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') || '{}')
const publishableKey = publishableKeys['default']

const secretKeys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}')
const secretKey = secretKeys['default']
```

### 4. Deploy das Functions

```bash
# Deploy health
supabase functions deploy health

# Deploy notify-delivery-update
supabase functions deploy notify-delivery-update
```

### 5. Testar Endpoints

```bash
# Testar health
curl https://seu-projeto.supabase.co/functions/v1/health

# Testar notify (substitua valores)
curl -X POST https://seu-projeto.supabase.co/functions/v1/notify-delivery-update \
  -H "Authorization: Bearer SEU_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"delivery_id":"uuid-aqui","status":"delivered","observation":"Teste"}'
```

---

## 🔑 Gerar Chaves VAPID

Para Web Push funcionar, você precisa gerar chaves VAPID:

```bash
# No diretório raiz do projeto
npx web-push generate-vapid-keys
```

Saída:
```
Public Key: BDxxx...
Private Key: abc123...
```

- **Public Key**: Adicione no `.env.local` como `VITE_VAPID_PUBLIC_KEY`
- **Private Key**: Adicione nos Secrets do Supabase com `supabase secrets set VAPID_PRIVATE_KEY=...`

---

## 📱 Configurar Whapi.Cloud

1. Acesse https://whapi.cloud
2. Crie conta e conecte um número de WhatsApp
3. No dashboard, obtenha o **API Token**
4. Adicione nos Secrets: `supabase secrets set WHAPI_TOKEN=seu-token`

**Limitações do plano free:**
- 100 mensagens/dia
- Apenas para testes

---

## 🩺 Keep-Alive (Evitar Hibernação)

O plano Free do Supabase hiberna após 7 dias sem atividade. Para evitar:

1. Acesse https://uptimerobot.com (ou cron-job.org)
2. Crie monitor HTTP
3. URL: `https://seu-projeto.supabase.co/functions/v1/health`
4. Intervalo: **3-4 dias**
5. Método: GET
6. Configurar alertas por email em caso de falha

---

## ✅ Verificação Final

Após executar tudo:

**No SQL Editor, execute:**

```sql
-- Verificar tabelas criadas
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

-- Deve retornar:
-- deliveries
-- delivery_events
-- push_subscriptions
-- user_addresses

-- Verificar RLS habilitado
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- Todas devem ter rowsecurity = true
```

**No Storage:**
- Bucket `delivery-photos` existe e é público

**Edge Functions:**
```bash
# Listar functions deployadas
supabase functions list

# Ver logs em tempo real
supabase functions logs health
supabase functions logs notify-delivery-update
```

---

## 🐛 Troubleshooting

### "relation does not exist"
- Certifique-se de executar migrations em ordem (001 → 005)

### "permission denied for schema public"
- Verifique se está usando a conta correta no Supabase

### Edge Function timeout
- Edge Functions têm limite de 10 segundos
- Se notificações demorarem, considere usar queue/background job

### VAPID errors
- Verifique se as chaves foram configuradas corretamente
- Public key deve estar no `.env.local` do frontend
- Private key nos Secrets do Supabase

---

**Próximos passos:** Voltar ao projeto frontend e implementar as rotas e componentes.
