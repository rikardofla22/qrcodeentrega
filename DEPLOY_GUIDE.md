# 🚀 Guia Rápido de Deploy - QR Entrega

**Status Atual:** Código 100% pronto. Aguardando deploy no Supabase.

---

## ✅ Já Está Pronto

- [x] Migrations SQL (001-005)
- [x] Edge Functions (health, notify-delivery-update)
- [x] VAPID Keys geradas
- [x] .env.local com public key

---

## 📋 Checklist de Deploy (30-45 min)

### 1️⃣ Obter Credenciais Supabase (5 min)

No dashboard do seu projeto Supabase:

1. Vá em **Settings > API Keys**
2. Na aba **"Publishable and secret API keys"**:
   - Se você vir um botão **"Create new API keys"**, clique nele primeiro
   - Isso cria as novas chaves (publishable e secret) ao lado das antigas (anon e service_role)
3. Copie as **novas chaves** (não as antigas "anon" e "service_role"):
   - **Project URL**: `https://seu-projeto.supabase.co`
   - **Publishable key (default)**: `sb_publishable_xxx...`
   - **Secret key (default)**: `sb_secret_xxx...` (anote essa separado, vai usar depois)

4. Adicione no arquivo `.env.local`:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxx...sua-chave-aqui
VITE_VAPID_PUBLIC_KEY=BA6OpflNigy1ftGhv3bKTE_mRO7HKpwF3jw6sbMAz6z1t4OE2VNEYcBf78iYYW6URlC6R-IWyH7_aqXqAYDER9k
```

**⚠️ IMPORTANTE:** Use as **novas chaves** (`sb_publishable_` e `sb_secret_`), NÃO as antigas (`anon` e `service_role`). As antigas serão depreciadas em janeiro de 2027.

### 2️⃣ Executar Migrations SQL (10 min)

No dashboard Supabase, vá em **SQL Editor**:

1. ✅ Abra `supabase/migrations/001_create_user_addresses.sql`
   - Copie todo o conteúdo
   - Cole no SQL Editor
   - Clique **Run** (canto inferior direito)
   - Aguarde "Success"

2. ✅ Abra `002_create_deliveries.sql`
   - Mesmo processo
   - Run → Success

3. ✅ Abra `003_create_delivery_events.sql`
   - Run → Success

4. ✅ Abra `004_create_push_subscriptions.sql`
   - Run → Success

5. ⏭️ **NÃO** execute `005` ainda (próximo passo)

### 3️⃣ Criar Bucket Manualmente (3 min)

1. No dashboard, vá em **Storage** (menu lateral)
2. Clique **"New bucket"**
3. Configure:
   - Name: `delivery-photos`
   - Public bucket: ✅ **ATIVAR** (toggle)
   - File size limit: `5` MB
   - Allowed MIME types: `image/jpeg, image/png, image/webp`
4. Clique **"Create bucket"**

### 4️⃣ Executar Migration 005 (2 min)

Agora sim, no **SQL Editor**:

1. ✅ Abra `005_create_storage_bucket.sql`
2. Run → Success (cria policies de acesso)

### 5️⃣ Verificar Tabelas (1 min)

No **SQL Editor**, execute:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

**Deve retornar:**
- deliveries
- delivery_events
- push_subscriptions
- user_addresses

✅ Todas com 4 linhas = Sucesso!

### 6️⃣ Instalar Supabase CLI (5 min)

No terminal do projeto:

```bash
npm install -g supabase
supabase login
```

Vai abrir o navegador para fazer login. Depois:

```bash
# Obter project-ref em Settings > General > Reference ID
supabase link --project-ref SEU_PROJECT_REF
```

### 7️⃣ Configurar Secrets (3 min)

**IMPORTANTE:** Use a **secret key** (`sb_secret_xxx`) que você copiou no passo 1, não a service_role antiga.

No terminal:

```bash
# VAPID Private Key
supabase secrets set VAPID_PRIVATE_KEY=O00Sr7tBLd0IQOArbFuoRGDaDRSH0-e1TiFNk9HZdtU

# VAPID Subject
supabase secrets set VAPID_SUBJECT=mailto:fabricadedesafios.tv@gmail.com

# App URL (trocar pelo seu domínio quando tiver, ou usar localhost por enquanto)
supabase secrets set APP_URL=http://localhost:5173
```

**Observação:** As Edge Functions leem automaticamente as chaves do ambiente via:
- `SUPABASE_PUBLISHABLE_KEYS` (JSON com chave "default")
- `SUPABASE_SECRET_KEYS` (JSON com chave "default")

Essas variáveis são criadas automaticamente pelo Supabase quando você gera as novas chaves.

### 8️⃣ Deploy Edge Functions (5 min)

No terminal:

```bash
# Deploy health
supabase functions deploy health

# Deploy notify-delivery-update  
supabase functions deploy notify-delivery-update
```

Aguarde "Deployed function" para cada uma.

### 9️⃣ Testar Endpoints (3 min)

```bash
# Testar health (deve retornar {"status":"healthy",...})
curl https://seu-projeto.supabase.co/functions/v1/health
```

Se retornar JSON com "healthy", sucesso! ✅

### 🔟 Configurar Keep-Alive (5 min)

1. Acesse https://uptimerobot.com (crie conta free)
2. Add New Monitor:
   - Monitor Type: **HTTP(s)**
   - Friendly Name: `QR Entrega Keep-Alive`
   - URL: `https://seu-projeto.supabase.co/functions/v1/health`
   - Monitoring Interval: **Every 3 days** (ou 4 dias)
3. Save

---

## ✅ Verificação Final

Execute no **SQL Editor**:

```sql
-- Verificar RLS habilitado
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
```

Todas devem ter `rowsecurity = true` ✅

---

## 🎯 Após Deploy Completo

Execute no terminal do projeto:

```bash
npm run dev
```

Acesse `http://localhost:5173` → Deve abrir o app! 🎉

---

## 🐛 Problemas Comuns

### "relation does not exist"
- Execute migrations em ordem (001 → 002 → 003 → 004)

### "must be owner of table buckets"
- ✅ Já corrigido! Crie bucket manualmente primeiro

### Edge Function timeout
- Verifique se secrets foram configurados
- Veja logs: `supabase functions logs notify-delivery-update`

### VAPID error no frontend
- Verifique se `.env.local` tem a public key
- Restart do `npm run dev` após editar .env

---

## 📱 Próxima Fase

Depois de tudo deployado:

**Fase 2:** Implementar frontend
- Service Worker customizado
- Componentes de UI base
- Hooks de Push Subscription
- Tela de cadastro conversacional
- Fluxo do entregador
- Rastreio do cliente

**Tempo estimado Fase 2:** 4-6 horas

---

**Dúvidas?** Consulte `supabase/README.md` para mais detalhes.
