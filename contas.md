github https://github.com/rikardofla22/qrcodeentrega.git

supabase conectado ao github
supabase e github conectado ao email fabricadedesafios.tv@gmail.com

## ⚠️ SUPABASE: Novas Chaves (Importante!)
A partir de janeiro de 2027, as chaves antigas (anon/service_role) serão depreciadas.
Este projeto já usa as NOVAS chaves desde o início:

**Frontend (.env.local):**
- VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxx (substitui "anon")

**Backend (Edge Functions):**
- SUPABASE_SECRET_KEYS (JSON com "default": "sb_secret_xxx") - substitui "service_role"
- Lido automaticamente pelas Edge Functions via Deno.env

**Como obter:**
Dashboard > Settings > API Keys > aba "Publishable and secret API keys"
Se não existir, clique em "Create new API keys"

Ref: https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys

## VAPID Keys (Web Push)
Generated: 2024-12-05

Public Key: BA6OpflNigy1ftGhv3bKTE_mRO7HKpwF3jw6sbMAz6z1t4OE2VNEYcBf78iYYW6URlC6R-IWyH7_aqXqAYDER9k
Private Key: O00Sr7tBLd0IQOArbFuoRGDaDRSH0-e1TiFNk9HZdtU

**Configuração:**
- Public Key: Adicionado em .env.local (VITE_VAPID_PUBLIC_KEY)
- Private Key: Adicionar no Supabase Secrets via CLI:
  `supabase secrets set VAPID_PRIVATE_KEY=O00Sr7tBLd0IQOArbFuoRGDaDRSH0-e1TiFNk9HZdtU`
- Subject: `supabase secrets set VAPID_SUBJECT=mailto:fabricadedesafios.tv@gmail.com`
