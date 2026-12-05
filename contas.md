github https://github.com/rikardofla22/qrcodeentrega.git

supabase conectado ao github
supabase e github conectado ao email fabricadedesafios.tv@gmail.com

## VAPID Keys (Web Push)
Generated: 2024-12-05

Public Key: BA6OpflNigy1ftGhv3bKTE_mRO7HKpwF3jw6sbMAz6z1t4OE2VNEYcBf78iYYW6URlC6R-IWyH7_aqXqAYDER9k
Private Key: O00Sr7tBLd0IQOArbFuoRGDaDRSH0-e1TiFNk9HZdtU

**Configuração:**
- Public Key: Adicionado em .env.local (VITE_VAPID_PUBLIC_KEY)
- Private Key: Adicionar no Supabase Secrets via CLI:
  `supabase secrets set VAPID_PRIVATE_KEY=O00Sr7tBLd0IQOArbFuoRGDaDRSH0-e1TiFNk9HZdtU`
- Subject: `supabase secrets set VAPID_SUBJECT=mailto:fabricadedesafios.tv@gmail.com`
