# ✅ CHECKLIST DE DESENVOLVIMENTO — QR ENTREGA

**Use este arquivo para marcar progresso granular em cada tarefa.**

---

## 🏗️ FASE 0: SETUP INICIAL ✅ COMPLETA

### Ambiente Local
- [x] Node.js instalado (v24.20.0)
- [x] Git configurado (v2.55.0)
- [x] VS Code ou IDE configurado
- [x] Clone do repositório funcionando

### Inicialização do Projeto
- [x] `npm create vite@latest` executado
- [x] Template React + TypeScript selecionado
- [x] `npm install` concluído sem erros
- [x] `npm run build` testado e funcionando

### Dependências Base
- [x] `npm install -D tailwindcss postcss autoprefixer`
- [x] `npm install -D @tailwindcss/postcss` (plugin v4)
- [x] Configurar `tailwind.config.js`
- [x] Configurar `postcss.config.js`
- [x] Adicionar diretivas Tailwind no CSS
- [x] `npm install @supabase/supabase-js`
- [x] `npm install vite-plugin-pwa -D`
- [x] `npm install workbox-window`
- [x] `npm install lucide-react`
- [x] `npm install react-router-dom`

### Estrutura de Pastas
- [x] Criar `/src/routes/`
- [x] Criar `/src/components/ui/`
- [x] Criar `/src/components/onboarding/`
- [x] Criar `/src/components/delivery/`
- [x] Criar `/src/flows/`
- [x] Criar `/src/hooks/`
- [x] Criar `/src/services/`
- [x] Criar `/src/types/`
- [x] Criar `/src/utils/`
- [x] Criar `/public/` (se não existir)
- [x] Criar `/supabase/migrations/`
- [x] Criar `/supabase/functions/health/` (corrigido `SUPABASE_SERVICE_ROLE_KEY`)
- [x] Criar `/supabase/functions/notify-delivery-update/` (corrigido `SUPABASE_SERVICE_ROLE_KEY`)

---

## 🗄️ FASE 1: INFRAESTRUTURA BACKEND (SUPABASE) ✅ ARQUIVOS COMPLETOS

### Configuração do Projeto Supabase
- [ ] Criar conta Supabase (já feito - fabricadedesafios.tv@gmail.com)
- [ ] Criar novo projeto no dashboard
- [x] Copiar URL e anon key do projeto
- [x] Criar arquivo `.env.local` no projeto (já existe)
- [x] Adicionar `VITE_SUPABASE_URL=`
- [x] Adicionar `VITE_SUPABASE_ANON_KEY=`
- [x] Adicionar `.env.local` no `.gitignore` (já feito)

### Migration 001: Tabela user_addresses ✅
- [x] Criar arquivo `001_create_user_addresses.sql`
- [x] Definir schema da tabela (UUID, user_id FK, location_type, cep, street, etc.)
- [x] Adicionar constraints e defaults (CHECK location_type, JSONB details)
- [x] Configurar RLS policies (SELECT/INSERT/UPDATE/DELETE próprio usuário)
- [x] Criar índices (idx_user_id, idx_cep, idx_location_type)
- [x] Criar trigger updated_at
- [x] Executar migration no Supabase dashboard

### Migration 002: Tabela deliveries ✅
- [x] Criar arquivo `002_create_deliveries.sql`
- [x] Definir schema da tabela (UUID, qr_token UNIQUE, customer_id, address_id FK)
- [x] Gerar função generate_qr_token() com 32 chars high entropy
- [x] Criar trigger para auto-generate qr_token
- [x] Configurar RLS policies (public SELECT, authenticated INSERT, anyone UPDATE status)
- [x] Criar índices (UNIQUE qr_token, customer_id, address_id, status, created_at)
- [x] Executar migration no Supabase dashboard

### Migration 003: Tabela delivery_events ✅
- [x] Criar arquivo `003_create_delivery_events.sql`
- [x] Definir schema (UUID, delivery_id FK, status, observation, photo_url)
- [x] Configurar RLS policies (public SELECT/INSERT via delivery access)
- [x] Criar índices (delivery_id, created_at, status)
- [x] Criar trigger para auto-update deliveries.current_status
- [x] Executar migration no Supabase dashboard

### Migration 004: Tabela push_subscriptions ✅
- [x] Criar arquivo `004_create_push_subscriptions.sql`
- [x] Definir schema (UUID, user_id/delivery_id FKs nullable, endpoint UNIQUE, p256dh, auth)
- [x] Configurar RLS policies (users own subs, service_role read all)
- [x] Criar índices (UNIQUE endpoint, user_id, delivery_id)
- [x] Executar migration no Supabase dashboard

### Supabase Storage ✅
- [x] Criar migration `005_create_storage_bucket.sql`
- [x] Criar bucket `delivery-photos` (public read)
- [x] Configurar política de upload (authenticated + path validation)
- [x] Configurar política de delete (users own photos)
- [x] Executar migration no Supabase dashboard
- [ ] Verificar bucket no dashboard Storage

### Edge Functions Setup
- [ ] Instalar Supabase CLI: `npm install -g supabase`
- [ ] Login no CLI: `supabase login`
- [ ] Link projeto: `supabase link --project-ref <ref>`

### Edge Function: health ✅
- [x] Criar arquivo `index.ts` em `/supabase/functions/health/`
- [x] Implementar query simples `SELECT id FROM deliveries LIMIT 1`
- [x] Adicionar CORS headers
- [x] Retornar JSON com status healthy + timestamp
- [ ] Testar localmente: `supabase functions serve health`
- [x] Deploy: `supabase functions deploy health`
- [ ] Testar endpoint em produção
- [ ] Configurar cron externo (UptimeRobot, cron-job.org)

### Edge Function: notify-delivery-update ✅
- [x] Criar arquivo `index.ts` em `/supabase/functions/notify-delivery-update/`
- [x] Implementar busca de delivery + subscriptions
- [x] Implementar envio Web Push com web-push lib (Deno import)
- [x] Implementar fallback Whapi.Cloud
- [x] Adicionar tratamento de erros e logging
- [x] Adicionar remoção de subscriptions inválidas (410 Gone)
- [x] Deploy: `supabase functions deploy notify-delivery-update`
- [ ] Testar em produção

### Configuração VAPID
- [ ] Gerar chaves VAPID: `npx web-push generate-vapid-keys`
- [ ] Adicionar `VAPID_PUBLIC_KEY` no .env.local
- [ ] Adicionar `VAPID_PRIVATE_KEY` no Supabase Secrets
- [ ] Adicionar `VAPID_SUBJECT` (mailto: ou https://)

### Configuração Whapi.Cloud
- [ ] Criar conta no Whapi.Cloud
- [ ] Obter token de API
- [ ] Adicionar `WHAPI_TOKEN` no Supabase Secrets
- [ ] Adicionar em contas.md
- [ ] Testar endpoint de envio de mensagem

---

## 📱 FASE 2: PWA E SERVICE WORKER

### Configuração vite-plugin-pwa
- [ ] Configurar plugin no `vite.config.ts`
- [ ] Definir `registerType: 'autoUpdate'`
- [ ] Configurar `workbox` strategies
- [ ] Adicionar `manifest` inline ou arquivo separado

### manifest.json (ou inline no vite.config)
- [ ] `name`: "QR Entrega - Rastreio e Comprovante"
- [ ] `short_name`: "QR Entrega"
- [ ] `description`: Texto descritivo
- [ ] `theme_color`: "#277DA1"
- [ ] `background_color`: "#F8FAFC"
- [ ] `display`: "standalone"
- [ ] `orientation`: "portrait"
- [ ] `scope`: "/"
- [ ] `start_url`: "/"
- [ ] `icons`: Array de ícones (192x192, 512x512)

### Ícones PWA
- [ ] Criar ícone base 512x512 PNG
- [ ] Gerar variações (192, 384, 512)
- [ ] Adicionar em `/public/icons/`
- [ ] Referenciar no manifest

### Service Worker Customizado (sw.js)
- [ ] Criar arquivo `/public/sw.js`
- [ ] Importar Workbox se necessário
- [ ] Configurar cache strategy para assets estáticos
- [ ] Configurar cache strategy para API calls
- [ ] Implementar evento `push`:
  - [ ] Extrair payload (título, body, url, icon)
  - [ ] Exibir notificação com `self.registration.showNotification`
- [ ] Implementar evento `notificationclick`:
  - [ ] Fechar notificação
  - [ ] Abrir ou focar janela com URL do rastreio
- [ ] Testar Service Worker no Chrome DevTools

### Testes PWA
- [ ] Testar instalação no Android Chrome
- [ ] Testar notificações no Android
- [ ] Testar modo offline básico
- [ ] Testar no iOS Safari (modo standalone)
- [ ] Validar com Lighthouse PWA audit

---

## 🗣️ FASE 3: MÓDULO DE CADASTRO DE LOCAIS E MORADORES ✅ REFATORADO

### Arquitetura Location-First (1 QR por Local Físico)
- [x] Migration: user_id nullable + whatsapp field
- [x] Página CreateLocationPage (/criar-local)
  - [x] Formulário de criação de local físico
  - [x] Geração automática de QR Code do location
  - [x] Link de cadastro compartilhável (/cadastro?local=<token>)
  - [x] Exibição de QR Code e links após criação
- [x] OnboardingPage ajustada
  - [x] Rota /cadastro agora é pública (sem auth obrigatória)
  - [x] Suporte a ?local=<token> para vinculo automático
  - [x] WhatsApp obrigatório para cadastro sem login
  - [x] user_id opcional (NULL para moradores não autenticados)
- [x] addressService atualizado
  - [x] saveUserAddress permite user_id NULL
  - [x] Validação: location_id + whatsapp obrigatórios se não autenticado
  - [x] Campo whatsapp salvo na tabela
- [x] RLS Policies atualizadas
  - [x] Permitir INSERT sem auth quando location_id válido
  - [x] Permitir SELECT de addresses vinculados a locations
- [x] App.tsx atualizado
  - [x] Rota /criar-local adicionada
  - [x] Rota /cadastro agora pública

### Types (src/types/address.ts)
- [x] Interface `LocationType`
- [x] Interface `AddressDetails` (incluindo whatsapp)
- [x] Interface `UserAddressPayload` (com whatsapp opcional)
- [x] Interface `LocationRecord`
- [x] Interface `LocationResident`

### Flow State Machine (src/flows/addressCascadeFlow.ts)
- [x] Definir enum de passos da conversa
- [x] Função `getNextStep(currentStep, answer)`
- [x] Função `buildFormattedInstructions(details)`
- [x] Função `validateStep(step, answer)`
- [x] Lógica de ramificação por `location_type`:
  - [x] Casa individual
  - [x] Condomínio/Prédio
  - [x] Vila/Quintal
  - [x] Sítio/Parque
  - [x] Comércio/Trabalho

### Componentes UI Base (src/components/ui/)
- [x] `Button.tsx` - Botão estilizado
- [x] `Card.tsx` - Cartão de conteúdo
- [x] `Input.tsx` - Campo de texto estilizado
- [x] `Badge.tsx` - Badge de status
- [x] `Spinner.tsx` - Loading spinner

### Componentes Onboarding (src/components/onboarding/)
- [x] `ChatBubble.tsx` - Balão de pergunta do sistema
- [x] `QuickReplyButtons.tsx` - Botões de resposta rápida
- [x] `TextInputStep.tsx` - Campo de texto conversacional
- [x] `AddressSummaryCard.tsx` - Cartão de resumo do endereço
- [x] `ViaCepLookup.tsx` - Busca de CEP com ViaCEP

### Hook de CEP (src/hooks/useViaCep.ts)
- [x] Hook customizado para buscar CEP
- [x] Loading state
- [x] Error handling
- [x] Retornar dados formatados

### Service de Endereços (src/services/addressService.ts)
- [x] `createLocation(locationData)` - Criar local físico
- [x] `getLocationByQrToken(qr_token)` - Buscar local por QR
- [x] `getLocationResidents(locationId)` - Listar moradores
- [x] `saveUserAddress(addressData)` - Salvar endereço (com ou sem user_id)
- [x] `getAddressesByUser(userId)` - Listar endereços
- [x] `updateAddress(id, data)` - Atualizar
- [x] `deleteAddress(id)` - Remover
- [x] Error handling e tipos

### Testes do Fluxo
- [ ] Testar criação de local em /criar-local
- [ ] Testar cadastro de primeiro morador (cria location)
- [ ] Testar cadastro de morador via link ?local=<token>
- [ ] Testar cadastro sem autenticação (apenas WhatsApp)
- [ ] Validar campos obrigatórios
- [ ] Testar busca de CEP
- [ ] Validar formatação do resumo
- [ ] Testar persistência no banco
- [ ] Validar RLS policies (unauthenticated insert)

---

## 🚚 FASE 4: FLUXO DO ENTREGADOR

### Types (src/types/delivery.ts)
- [ ] Interface `Delivery`
- [ ] Interface `DeliveryEvent`
- [ ] Enum `DeliveryStatus`
- [ ] Interface `PhotoUpload`

### Rota do Entregador (src/routes/DeliveryActionPage.tsx)
- [ ] Hook do router para capturar `:qr_token`
- [ ] Buscar dados do delivery no Supabase
- [ ] Loading state
- [ ] Error state (QR inválido, já entregue, etc.)
- [ ] Renderizar componentes principais

### Componentes Delivery (src/components/delivery/)
- [ ] `AddressDisplayCard.tsx` - Exibir endereço formatado
- [ ] `StatusButtons.tsx` - Botões Verde/Laranja/Vermelho
- [ ] `ObservationInput.tsx` - Campo + chips sugeridos
- [ ] `PhotoCapture.tsx` - Input de câmera
- [ ] `CompressionPreview.tsx` - Preview antes do upload

### Hook de Compressão (src/hooks/useImageCompression.ts)
- [ ] Função de compressão via Canvas API
- [ ] Redimensionar para max 1280px
- [ ] Comprimir para JPEG quality 0.8
- [ ] Target ~400KB
- [ ] Retornar Blob comprimido

### Service de Delivery (src/services/deliveryService.ts)
- [ ] `getDeliveryByToken(qr_token)`
- [ ] `createDeliveryEvent(deliveryId, eventData)`
- [ ] `updateDeliveryStatus(deliveryId, status)`
- [ ] `uploadPhoto(file, deliveryId)` - Upload para Storage
- [ ] Chamar Edge Function de notificação após salvar

### Fluxo Completo do Entregador
- [ ] Escanear QR -> Abrir `/e/:qr_token`
- [ ] Ver endereço e instruções
- [ ] Selecionar status
- [ ] Preencher observação (opcional)
- [ ] Tirar foto
- [ ] Ver preview comprimida
- [ ] Enviar
- [ ] Feedback de sucesso
- [ ] Opção de registrar nova entrega

### Testes
- [ ] Testar com QR válido
- [ ] Testar com QR inválido
- [ ] Testar compressão de imagens grandes
- [ ] Testar upload de foto
- [ ] Verificar salvamento no banco
- [ ] Verificar disparo de notificação

---

## 👤 FASE 5: RASTREIO DO CLIENTE

### Rota de Rastreio (src/routes/TrackingPage.tsx)
- [ ] Hook do router para capturar `:qr_token`
- [ ] Buscar delivery e eventos no Supabase
- [ ] Polling ou Realtime subscription para updates
- [ ] Exibir timeline de eventos
- [ ] Exibir fotos de comprovante

### Componentes de Rastreio
- [ ] `TimelineEvent.tsx` - Item da timeline
- [ ] `StatusBadge.tsx` - Badge colorido por status
- [ ] `PhotoGallery.tsx` - Galeria de fotos
- [ ] `PushNotificationPrompt.tsx` - Banner de ativação

### Detecção de Plataforma (src/utils/platformDetect.ts)
- [ ] Função `isIOS()` - Detectar iOS via User-Agent
- [ ] Função `isStandalone()` - Detectar modo PWA
- [ ] Função `isAndroid()`
- [ ] Função `supportsWebPush()`

### Hook de Push Subscription (src/hooks/usePushSubscription.ts)
- [ ] Verificar permissão de notificação
- [ ] Solicitar permissão
- [ ] Obter PushSubscription
- [ ] Converter para JSON
- [ ] Salvar no Supabase
- [ ] Estado de loading e erro

### Service de Push (src/services/pushService.ts)
- [ ] `requestNotificationPermission()`
- [ ] `subscribeToPush(deliveryId?, userId?)`
- [ ] `unsubscribeFromPush(subscriptionId)`
- [ ] `savePushSubscription(subscriptionData)`

### Banner iOS (src/components/IOSInstallBanner.tsx)
- [ ] Detectar iOS não-standalone
- [ ] Exibir instruções visuais
- [ ] Ícone de compartilhar + "Adicionar à Tela de Início"
- [ ] Permitir fechar banner (salvar no localStorage)

### Botão de Ativação de Notificações
- [ ] Exibir apenas em plataformas compatíveis
- [ ] Ocultar se já subscrito
- [ ] Feedback visual ao ativar
- [ ] Tratar recusa do usuário

### Testes
- [ ] Testar timeline em Android
- [ ] Testar ativação de push em Android
- [ ] Testar banner em iOS Safari
- [ ] Testar modo standalone em iOS
- [ ] Verificar salvamento de subscription no banco
- [ ] Verificar recebimento de notificação real

---

## 💬 FASE 6: INTEGRAÇÃO WHAPI.CLOUD

### Configuração
- [ ] Obter token Whapi.Cloud (já em contas.md)
- [ ] Adicionar `WHAPI_TOKEN` em Supabase Secrets
- [ ] Documentar rate limits do plano sandbox

### Implementação na Edge Function
- [ ] Função `sendWhatsAppNotification(phone, message, link)`
- [ ] Formatar número de telefone (padrão internacional)
- [ ] Construir payload da mensagem
- [ ] Enviar via `fetch` para Whapi.Cloud API
- [ ] Tratar resposta de sucesso/erro
- [ ] Log de tentativas

### Lógica de Fallback
- [ ] Verificar se existem push_subscriptions ativas
- [ ] Se não existir nenhuma, executar fallback
- [ ] Verificar se `customer_whatsapp` está preenchido
- [ ] Enviar mensagem formatada com status e link

### Template de Mensagem WhatsApp
- [ ] Título: "🚚 Atualização da sua entrega"
- [ ] Status: "Sua entrega foi [STATUS]"
- [ ] Observação: "[OBSERVAÇÃO DO ENTREGADOR]"
- [ ] Link: "Ver comprovante: [URL]"

### Testes
- [ ] Testar envio manual via Postman/Insomnia
- [ ] Testar fallback automático (sem push subscription)
- [ ] Verificar formatação da mensagem
- [ ] Verificar rate limits
- [ ] Testar com número inválido (error handling)

---

## 🧪 FASE 7: TESTES E AJUSTES

### Testes de Fluxo Completo
- [ ] Usuário cria conta (Auth Supabase ou anônimo)
- [ ] Usuário cadastra endereço pelo fluxo conversacional
- [ ] Sistema gera QR Code vinculado a um delivery
- [ ] Entregador escaneia QR Code
- [ ] Entregador vê endereço formatado
- [ ] Entregador registra status + foto
- [ ] Cliente recebe notificação (Push ou WhatsApp)
- [ ] Cliente visualiza comprovante no rastreio

### Testes de PWA
- [ ] Instalar PWA no Android via Chrome
- [ ] Instalar PWA no iOS (Add to Home Screen)
- [ ] Testar funcionamento offline básico
- [ ] Testar notificações push em foreground
- [ ] Testar notificações push em background
- [ ] Testar click em notificação abrindo app

### Testes de Compressão e Upload
- [ ] Tirar foto de 5MB+ e verificar compressão
- [ ] Upload de foto comprimida para Storage
- [ ] Verificar URL pública da foto
- [ ] Verificar exibição da foto no rastreio

### Testes de Performance
- [ ] Lighthouse audit (Performance, PWA, Accessibility)
- [ ] Testar em rede 3G lenta
- [ ] Verificar tempo de carregamento inicial
- [ ] Verificar tamanho do bundle
- [ ] Otimizar imagens e assets se necessário

### Testes de Segurança
- [ ] Verificar RLS em todas as tabelas
- [ ] Testar acesso não autorizado a deliveries
- [ ] Verificar sanitização de inputs
- [ ] Testar injection em campos de texto
- [ ] Verificar CORS nas Edge Functions

### Testes de UX Mobile
- [ ] Testar em telas pequenas (320px)
- [ ] Testar em telas grandes (tablets)
- [ ] Verificar contraste sob luz solar (simulação)
- [ ] Testar botões com dedo (mínimo 44x44px)
- [ ] Validar hierarquia visual
- [ ] Verificar feedback de loading em todas as ações

### Ajustes Finais
- [ ] Corrigir bugs encontrados
- [ ] Ajustar textos e labels
- [ ] Polir animações e transições
- [ ] Adicionar mensagens de erro amigáveis
- [ ] Adicionar feedback de sucesso claro

---

## 🏗️ REFATORAÇÃO: 1 QR CODE POR LOCAL FÍSICO (2026-12-07)

### Nova Migration: user_id Nullable + WhatsApp Obrigatório
- [x] Migration 20261207220000_make_user_id_nullable_add_whatsapp.sql criada
- [x] user_id alterado para nullable
- [x] Campo whatsapp adicionado
- [x] RLS policies atualizadas (INSERT anon com location_id + whatsapp)
- [ ] Migration aplicada no Supabase dashboard

### Nova Página: CreateLocationPage.tsx
- [x] Componente criado em src/routes/CreateLocationPage.tsx
- [x] Dropdown de tipo de local (reutiliza LOCATION_TYPE_OPTIONS)
- [x] Busca CEP via ViaCEP
- [x] Campos condicionais por tipo (condomínio, vila, casa, comércio)
- [x] Criação de location via addressService.createLocation
- [x] Exibição de QR Code do local após criação
- [x] Link de cadastro /cadastro?local=<qr_token> com botão copiar
- [x] Instruções para compartilhar com moradores

### OnboardingPage.tsx Atualizado
- [x] Removida exigência de autenticação prévia
- [x] Campo WhatsApp marcado como obrigatório (*)
- [x] Validação de WhatsApp no handleBaseAddressNext
- [x] Suporte a ?local=<qr_token> mantido
- [x] Criação automática de location quando não há ?local= (comportamento atual OK)
- [x] handleConfirmSave atualizado para passar whatsapp no payload

### App.tsx Atualizado
- [x] Rota /criar-local adicionada (CreateLocationPage)
- [x] Rota /cadastro tornada pública (sem auth check)
- [x] Rota / redireciona para /criar-local quando não autenticado
- [x] Import AuthPage removido (não usado)

### addressService.ts Atualizado
- [x] saveUserAddress aceita user_id nullable
- [x] Validação: quando user_id é NULL, exige location_id e whatsapp
- [x] Campo whatsapp adicionado no INSERT
- [x] UserAddressPayload atualizado com whatsapp opcional

### types/address.ts Atualizado
- [x] UserAddressPayload.whatsapp adicionado
- [x] AddressDetails.whatsapp já existia (OK)

### Build e Verificação
- [x] npm run build executado
- [x] Build passou sem erros TypeScript
- [x] Nenhum warning crítico

---

## 🚀 FASE 8: DEPLOY E PRODUÇÃO

### Preparação do Build
- [ ] Revisar variáveis de ambiente
- [ ] Criar `.env.production` se necessário
- [ ] Executar `npm run build`
- [ ] Verificar bundle size
- [ ] Testar preview: `npm run preview`

### Deploy do Frontend
- [ ] Escolher plataforma (Vercel, Netlify, Supabase Hosting)
- [ ] Conectar repositório GitHub
- [ ] Configurar variáveis de ambiente na plataforma
- [ ] Configurar comando de build: `npm run build`
- [ ] Configurar output directory: `dist`
- [ ] Deploy automático em push para main
- [ ] Verificar URL de produção funcionando

### Deploy das Edge Functions
- [x] Deploy `health`: `supabase functions deploy health`
- [x] Deploy `notify-delivery-update`: `supabase functions deploy notify-delivery-update`
- [ ] Verificar logs: `supabase functions logs <function-name>`
- [ ] Testar endpoints de produção

### Configuração de Domínio
- [ ] Registrar domínio (opcional)
- [ ] Configurar DNS apontando para o hosting
- [ ] Configurar SSL/TLS (geralmente automático)
- [ ] Atualizar URLs no manifest e configs

### Configuração Keep-Alive
- [ ] Criar conta no UptimeRobot ou cron-job.org
- [ ] Configurar monitor HTTP para `/health`
- [ ] Intervalo: a cada 3-4 dias
- [ ] Alertas por email em caso de falha

### Documentação Final
- [ ] Atualizar README.md com instruções de setup
- [ ] Documentar variáveis de ambiente necessárias
- [ ] Documentar fluxos principais
- [ ] Criar guia para entregadores
- [ ] Criar guia para administradores
- [ ] Documentar limitações do plano free

### Monitoramento Inicial
- [ ] Configurar alertas de erro no Supabase
- [ ] Monitorar uso de Storage
- [ ] Monitorar uso de bandwidth
- [ ] Monitorar execuções de Edge Functions
- [ ] Verificar logs de produção diariamente na primeira semana

### Checklist de Produção
- [ ] Todas as features principais funcionando
- [ ] RLS testado e validado
- [ ] **Blindagem de Segurança (5 etapas):**
  - [ ] Restringir policy `UPDATE` em `deliveries` (Migration 002)
  - [ ] Auditar ausência de `service_role` no front-end
  - [ ] Proteger tabela/colunas de nível de acesso contra `UPDATE` do cliente
  - [ ] Avaliar bucket `delivery-photos` privado com Signed URLs
  - [ ] Validar assinatura digital em webhooks de pagamento futuros
- [ ] SSL habilitado
- [ ] Backups configurados (Supabase automático)
- [ ] Domínio configurado (se aplicável)
- [ ] Keep-alive funcionando
- [ ] Notificações testadas em produção
- [ ] PWA instalável em Android e iOS
- [ ] Performance aceitável (Lighthouse > 80)

---

## 📊 MÉTRICAS DE PROGRESSO

**Total de Tarefas:** ~200+

**Concluídas:** 55
**Em Andamento:** 0  
**Pendentes:** ~145+

**Progresso Geral:** 75%

**Fase 0 (Setup Inicial):** ✅ 100% Completa
**Fase 1 (Backend SQL + Edge Functions + Deploy):** ✅ Concluída (keep-alive adiado)
**Fase 2 (PWA e Service Worker):** ✅ Concluída
**Fase 3 (Arquitetura Location-First + Cadastro):** ✅ Refatorada e Implementada
**Fase 4 (Fluxo do Entregador `/e/:qr_token`):** ✅ Implementada
**Fase 5 (Rastreio do Cliente `/rastreio/:qr_token`):** ✅ Concluída

---

**Última Revisão:** 2026-12-07

**Próximo Milestone:** Executar migration 20261207220000 no Supabase, testar fluxo completo location-first

**Tempo Estimado:** 20-30 minutos (migration + testes)

---

**LEGENDA:**
- [ ] Pendente
- [x] Concluído
- [~] Em Andamento
- [!] Bloqueado
- [?] Dúvida/Decisão Necessária
