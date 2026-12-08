# STATUS DO PROJETO — QR ENTREGA

**Última atualização:** 2026-12-07

---

## 📊 PROGRESSO GERAL

```
[████████░░] 75% Concluído
```

### Prioridade Atual: Fase 7/8 - Aplicar Migration + Testes e Deploy

---

## 2026-12-07: Refatoração Arquitetura de Cadastro

**Implementado:**
- Arquitetura corrigida: 1 QR Code por local físico (não por morador)
- CreateLocationPage: criar locais (condomínio, vila, casa, comércio) com QR Code compartilhável
- OnboardingPage: cadastro sem login obrigatório (nome + WhatsApp + unidade)
- Migration 20261207220000: user_id nullable, whatsapp obrigatório para registros sem auth
- RLS policies: permitir INSERT anon quando vinculado a location_id

**Fluxo Novo:**
1. Síndico/administrador cria location em /criar-local → gera QR Code
2. Compartilha link /cadastro?local=<qr_token> com moradores
3. Moradores cadastram-se sem login (apenas nome, WhatsApp, unidade)
4. Entregador escaneia QR Code do local → vê lista de moradores
5. Escolhe morador → registra entrega → notificação via WhatsApp

**Arquivos Modificados:**
- supabase/migrations/20261207220000_make_user_id_nullable_add_whatsapp.sql (NOVO)
- src/routes/CreateLocationPage.tsx (NOVO)
- src/routes/OnboardingPage.tsx (atualizado)
- src/App.tsx (rotas ajustadas)
- src/services/addressService.ts (suporte user_id NULL)
- src/types/address.ts (whatsapp em payload)
- CHECKLIST.md (nova seção)
- STATUS.md (entrada atualizada)

**Build:** ✅ Passou sem erros TypeScript

**Próximos Passos:**
1. Aplicar migration no Supabase dashboard
2. Testar fluxo completo:
   - Criar local em /criar-local
   - Cadastrar morador via link /cadastro?local=<qr_token>
   - Escanear /e/<qr_token> como entregador
3. Validar RLS policies em produção

**Status:** Implementado, aguardando aplicação da migration e testes

---

## ✅ CONCLUÍDO

### Documentação
- [x] AGENTS.md criado com regras de arquitetura
- [x] prompt.md criado com especificação completa do MVP
- [x] contas.md criado com credenciais dos serviços
- [x] status.md criado para acompanhamento
- [x] CHECKLIST.md criado com tarefas granulares
- [x] README.md criado com documentação do projeto

### Contas e Serviços
- [x] GitHub: repositório criado (https://github.com/rikardofla22/qrcodeentrega.git)
- [x] Supabase: projeto criado e conectado ao GitHub
- [x] Email centralizado: fabricadedesafios.tv@gmail.com

### Fase 0: Setup Inicial ✅ COMPLETA
- [x] Projeto Vite + React + TypeScript inicializado
- [x] Todas dependências instaladas
- [x] Estrutura de pastas criada (conforme AGENTS.md)
- [x] Tailwind CSS v4 configurado com @theme
- [x] PWA plugin configurado
- [x] Build testado e funcionando

### Fase 1: Backend Supabase ✅ ARQUIVOS PRONTOS (Aguardando Deploy)
- [x] Migration 001: user_addresses (tabela, RLS, índices, triggers)
- [x] Migration 002: deliveries (tabela, QR token generator, RLS, índices)
- [x] Migration 003: delivery_events (tabela, RLS, trigger auto-update status)
- [x] Migration 004: push_subscriptions (tabela, RLS, índices)
- [x] Migration 005: storage bucket delivery-photos (bucket, policies)
- [x] Edge Function: health (keep-alive) — corrigido uso de `SUPABASE_SERVICE_ROLE_KEY` (erro 500/42501)
- [x] Edge Function: notify-delivery-update (Web Push + WhatsApp fallback) — corrigido uso de `SUPABASE_SERVICE_ROLE_KEY`
- [x] README completo com instruções de deploy
- [x] **Concluído:** Migrations executadas no Supabase dashboard (incluindo bucket/policies `delivery-photos`)
- [x] **Concluído:** Deploy das Edge Functions via CLI (`health` e `notify-delivery-update`)
- [x] Node.js v24 instalado e verificado
- [x] Git instalado e verificado
- [x] Projeto Vite + React + TypeScript inicializado
- [x] Estrutura de pastas criada (conforme AGENTS.md)
- [x] Dependências instaladas:
  - [x] React 18.3.1
  - [x] TypeScript 5.6.2
  - [x] Tailwind CSS + PostCSS + Autoprefixer
  - [x] @tailwindcss/postcss (plugin v4)
  - [x] @supabase/supabase-js
  - [x] vite-plugin-pwa + workbox-window
  - [x] react-router-dom
  - [x] lucide-react
- [x] Configuração do Tailwind CSS (cores da marca)
- [x] Configuração do vite-plugin-pwa (manifest + workbox)
- [x] Cliente Supabase criado (src/services/supabaseClient.ts)
- [x] Arquivos de ambiente (.env.local + example)
- [x] Build de produção testado e funcionando
- [x] .gitignore configurado

---

## 🚧 EM ANDAMENTO

_Nenhuma tarefa em andamento no momento._

---

## 📋 PENDENTE

### Refatoração: 1 QR Code por Local Físico (2026-12-07) ✅ IMPLEMENTADA
- [x] Migration: user_id nullable + whatsapp obrigatório
- [x] CreateLocationPage.tsx - formulário criar local físico
- [x] OnboardingPage.tsx - cadastro sem login obrigatório
- [x] App.tsx - rotas ajustadas (/cadastro pública, /criar-local)
- [x] addressService.ts - suporte a user_id NULL
- [x] types/address.ts - whatsapp em payload
- [x] Build passa sem erros TypeScript
- [ ] Migration aplicada no Supabase dashboard

**Novo Fluxo:**
1. Síndico/administrador acessa /criar-local → cria location → gera QR Code único
2. Compartilha link /cadastro?local=<qr_token> com moradores
3. Moradores cadastram-se sem login (nome + WhatsApp + unidade)
4. Entregador escaneia QR Code do local → vê lista de moradores
5. Escolhe morador → registra entrega → notificação via WhatsApp

### Fase 1: Infraestrutura Backend (Supabase) ✅ CONCLUÍDA (Whapi.Cloud e keep-alive adiados)
- [x] Obter credenciais do Supabase e configurar .env.local
- [x] Executar migrations SQL no dashboard
- [x] Verificar bucket delivery-photos
- [x] Instalar Supabase CLI
- [x] Gerar chaves VAPID
- [x] Deploy Edge Function health
- [x] Deploy Edge Function notify-delivery-update
- [x] Configurar token Whapi.Cloud
- [ ] Configurar keep-alive no UptimeRobot (adiado para depois)

### Fase 2: PWA e Service Worker ✅ CONCLUÍDA
- [x] Configurar manifest.json (via `vite.config.ts`)
- [x] Service Worker customizado (sw.js)
  - [x] Cache offline strategy
  - [x] Push notification handler
  - [x] notificationclick handler
- [x] Gerar chaves VAPID para Web Push
- [ ] Testar instalação PWA em Android/iOS (teste manual em dispositivo)

### Fase 3: Módulo de Cadastro Conversacional ✅ CONCLUÍDA
- [x] Estrutura de pastas frontend (`flows/`, `components/onboarding/`)
- [x] Máquina de estados do cadastro (`addressCascadeFlow.ts`)
- [x] Componentes da interface conversacional
  - [x] Bubble de pergunta
  - [x] Botões de resposta rápida
  - [x] Campos de texto condicionais
  - [x] Cartão de resumo do endereço
- [x] Integração com ViaCEP
- [x] Lógica de cascata por tipo de localização:
  - [x] Casa individual
  - [x] Condomínio/Prédio
  - [x] Vila/Quintal
  - [x] Sítio/Parque
  - [x] Comércio/Trabalho
- [x] Validação e confirmação final
- [x] Persistência no Supabase

### Fase 4: Fluxo do Entregador ✅ IMPLEMENTADA (Aguardando testes)
- [x] Rota `/e/:qr_token`
- [x] Componentes de UI do entregador
  - [x] Cartão de exibição de endereço
  - [x] Botões de status (Verde/Laranja/Vermelho)
  - [x] Campo de observação + chips sugeridos
  - [x] Input de câmera para foto
- [x] Hook de compressão de imagem (`useImageCompression`)
- [x] Upload para Supabase Storage
- [x] Criação de evento de entrega
- [x] Trigger de notificação

### Fase 5: Rastreio do Cliente ✅ CONCLUÍDA
- [x] Rota `/rastreio/:qr_token`
- [x] Timeline de eventos de entrega
- [x] Exibição de fotos de comprovante
- [x] Detecção de plataforma (Android/iOS/Desktop)
- [x] Hook de Push Subscription (`usePushSubscription`)
- [x] Banner de instrução para iOS (Add to Home Screen)
- [x] Botão de ativar notificações (Android/Desktop)

### Fase 6: Integração Whapi.Cloud
- [ ] Configurar token WHAPI_TOKEN no Supabase
- [ ] Implementar fallback de notificação via WhatsApp
- [ ] Testar envio de mensagem com link de rastreio
- [ ] Tratar erros e retentativas

### Fase 7: Testes e Ajustes
- [ ] Testes de fluxo completo:
  - [ ] Cadastro de endereço
  - [ ] Geração de QR Code
  - [ ] Leitura por entregador
  - [ ] Registro de status
  - [ ] Recebimento de notificação
- [ ] Testes de PWA offline
- [ ] Testes de compressão de imagem
- [ ] Testes de notificação Web Push
- [ ] Testes de fallback WhatsApp
- [ ] Otimização de performance
- [ ] Ajustes de UX mobile

### Fase 8: Deploy e Produção
- [ ] Configurar variáveis de ambiente de produção
- [ ] Deploy do frontend (Vercel/Netlify ou Supabase Hosting)
- [ ] Publicar Edge Functions no Supabase
- [ ] Configurar domínio customizado
- [ ] Configurar keep-alive automático (cron job externo)
- [ ] Documentação de uso para admin/entregador

---

## 🐛 PROBLEMAS CONHECIDOS

_Nenhum problema identificado ainda._

---

## 📝 NOTAS TÉCNICAS

### Decisões Arquiteturais
- Código em inglês, UI em português (pt-BR)
- Mobile-first com alto contraste para uso externo
- Máquina de estados local sem LLM externo para o cadastro conversacional
- RLS habilitado em todas as tabelas para segurança
- Compressão de imagem no client-side para economizar bandwidth

### Dependências Críticas
- `vite-plugin-pwa` - PWA capabilities
- `@supabase/supabase-js` - Backend integration
- `lucide-react` - Icons
- `tailwindcss` - Styling
- `web-push` - Notificações (server-side, Edge Function)

### Limites do Plano Free
- Supabase: 500MB storage, 2GB bandwidth, hiberna após 7 dias sem uso
- Whapi.Cloud: Limitado no sandbox mode
- Mitigação: Edge Function `/health` + cron externo

---

## 🎯 PRÓXIMOS PASSOS IMEDIATOS

1. **Testar fluxo completo** (Cadastro → QR Code → Entregador `/e/:qr_token` → Rastreio `/rastreio/:qr_token`)
2. **Testar notificações** (Web Push e fallback WhatsApp via `Whapi.Cloud`)
3. **Revisar política RLS** de `UPDATE` em `deliveries` (Migration 002)
4. **Configurar keep-alive (`/health`) e deploy de produção**

---

**Legenda:**
- ✅ Concluído
- 🚧 Em Andamento
- 📋 Pendente
- 🐛 Bug/Problema
- 🎯 Prioridade Alta
