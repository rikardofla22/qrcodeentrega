# STATUS DO PROJETO — QR ENTREGA

**Última atualização:** 2024-12-05

---

## 📊 PROGRESSO GERAL

```
[████░░░░░░] 35% Concluído
```

### Prioridade Atual: Fase 1 - Infraestrutura Backend (Supabase)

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
- [x] Edge Function: health (keep-alive)
- [x] Edge Function: notify-delivery-update (Web Push + WhatsApp fallback)
- [x] README completo com instruções de deploy
- [ ] **Próximo:** Executar migrations no Supabase dashboard
- [ ] **Próximo:** Deploy das Edge Functions via CLI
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

### Fase 1: Infraestrutura Backend (Supabase) - PRÓXIMA
- [ ] Obter credenciais do Supabase e configurar .env.local
- [ ] Executar migrations SQL no dashboard
- [ ] Verificar bucket delivery-photos
- [ ] Instalar Supabase CLI
- [ ] Gerar chaves VAPID
- [ ] Deploy Edge Function health
- [ ] Deploy Edge Function notify-delivery-update
- [ ] Configurar token Whapi.Cloud
- [ ] Configurar keep-alive no UptimeRobot

### Fase 2: PWA e Service Worker
- [ ] Configurar manifest.json
- [ ] Service Worker customizado (sw.js)
  - [ ] Cache offline strategy
  - [ ] Push notification handler
  - [ ] notificationclick handler
- [ ] Gerar chaves VAPID para Web Push
- [ ] Testar instalação PWA em Android/iOS

### Fase 3: Módulo de Cadastro Conversacional
- [ ] Estrutura de pastas frontend (`flows/`, `components/onboarding/`)
- [ ] Máquina de estados do cadastro (`addressCascadeFlow.ts`)
- [ ] Componentes da interface conversacional
  - [ ] Bubble de pergunta
  - [ ] Botões de resposta rápida
  - [ ] Campos de texto condicionais
  - [ ] Cartão de resumo do endereço
- [ ] Integração com ViaCEP
- [ ] Lógica de cascata por tipo de localização:
  - [ ] Casa individual
  - [ ] Condomínio/Prédio
  - [ ] Vila/Quintal
  - [ ] Sítio/Parque
  - [ ] Comércio/Trabalho
- [ ] Validação e confirmação final
- [ ] Persistência no Supabase

### Fase 4: Fluxo do Entregador
- [ ] Rota `/e/:qr_token`
- [ ] Componentes de UI do entregador
  - [ ] Cartão de exibição de endereço
  - [ ] Botões de status (Verde/Laranja/Vermelho)
  - [ ] Campo de observação + chips sugeridos
  - [ ] Input de câmera para foto
- [ ] Hook de compressão de imagem (`useImageCompression`)
- [ ] Upload para Supabase Storage
- [ ] Criação de evento de entrega
- [ ] Trigger de notificação

### Fase 5: Rastreio do Cliente
- [ ] Rota `/rastreio/:qr_token`
- [ ] Timeline de eventos de entrega
- [ ] Exibição de fotos de comprovante
- [ ] Detecção de plataforma (Android/iOS/Desktop)
- [ ] Hook de Push Subscription (`usePushSubscription`)
- [ ] Banner de instrução para iOS (Add to Home Screen)
- [ ] Botão de ativar notificações (Android/Desktop)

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

1. **Obter credenciais do Supabase e adicionar ao .env.local**
2. **Criar migrations SQL (user_addresses, deliveries, delivery_events, push_subscriptions)**
3. **Configurar RLS policies em todas as tabelas**
4. **Criar bucket delivery-photos no Storage**
5. **Implementar Edge Function /health**
6. **Implementar Edge Function /notify-delivery-update**

---

**Legenda:**
- ✅ Concluído
- 🚧 Em Andamento
- 📋 Pendente
- 🐛 Bug/Problema
- 🎯 Prioridade Alta
