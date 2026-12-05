# PROMPT DE DESENVOLVIMENTO — PROJETO: QR ENTREGA (PWA DE RASTREIO E COMPROVANTE POR QR CODE)

Atue como um Arquiteto de Software Sênior Full-Stack. Vamos construir o MVP completo de um sistema chamado **QR Entrega**, um PWA (Progressive Web App) de comprovação de entrega e notificação em tempo real via QR Code, sem necessidade de instalação via loja de aplicativos.

---

## 1. STACK TECNOLÓGICA E SERVIÇOS (CUSTO ZERO / MVP)

- **Frontend / PWA:** React + TypeScript + Vite (`vite-plugin-pwa`) + Tailwind CSS + Lucide Icons.
- **Backend & Banco de Dados:** Supabase (PostgreSQL, Supabase Auth, Supabase Storage para fotos de comprovação, Supabase Edge Functions em TypeScript/Deno).
- **Notificações Principais:** Web Push API nativa (`web-push` com chaves VAPID) via Service Worker customizado.
- **Notificações Fallback (WhatsApp):** Integração via webhook/Edge Function preparada para a API **Whapi.Cloud** (usada quando o cliente estiver no iOS sem PWA instalado na Tela de Início ou quando não houver `push_subscription` ativa).
- **Keep-Alive (Plano Free Supabase):** Criar uma Edge Function leve `/health` (consulta simples `SELECT 1`) para ser chamada externamente a cada 3–4 dias e evitar que o projeto Supabase hiberne após 7 dias de inatividade.

---

## 2. IDENTIDADE VISUAL E PALETA DE CORES

Interface mobile-first de alto contraste para uso externo sob luz solar forte, com botões grandes e fáceis de tocar:
- **Cor Principal / Marca:** Azul-petróleo / Azul forte (`#277DA1` / `#1D4ED8`)
- **Status "Entregue":** Verde (`#16A34A` / `#2D6A4F`)
- **Status "Deixado no Balcão / Portaria / Terceiro":** Laranja / Âmbar (`#F77F00` / `#D97706`)
- **Status "Não Entregue / Avaria / Produto Aberto":** Vermelho (`#DC2626`)
- **Fundo e Tipografia:** Fundo claro (`#F8FAFC`) e texto escuro (`#0F172A`).

---

## 3. ARQUITETURA DE DADOS (POSTGRESQL / SUPABASE)

Crie as migrations SQL com RLS (Row Level Security) adequado:

1. **`user_addresses`** (Armazena endereços com estrutura flexível para cascata):
   - `id` (UUID, PK)
   - `user_id` (UUID, FK -> `auth.users`)
   - `location_type` (TEXT: `'casa'`, `'condominio'`, `'vila_quintal'`, `'sitio_parque'`, `'comercio'`)
   - `cep` (TEXT)
   - `street` (TEXT)
   - `main_number` (TEXT)
   - `neighborhood` (TEXT)
   - `city` (TEXT)
   - `details` (JSONB — armazena respostas dinâmicas da árvore de decisão)
   - `formatted_instructions` (TEXT — frase resumida e clara pronta para exibição ao entregador)
   - `authorized_receivers` (TEXT[] — ex.: `['Portaria', 'Balcão', 'Vizinho Casa 2']`)
   - `created_at` (TIMESTAMPTZ)

2. **`deliveries`** (Pedidos/Pacotes com QR Code único):
   - `id` (UUID, PK)
   - `qr_token` (TEXT, UNIQUE, gerado com alta entropia para URL segura `/e/:qr_token`)
   - `customer_id` (UUID, FK -> `auth.users`, nullable caso compra avulsa)
   - `customer_name` (TEXT)
   - `customer_whatsapp` (TEXT — formato internacional ex: `5521999999999`)
   - `address_id` (UUID, FK -> `user_addresses`)
   - `current_status` (TEXT: `'pending'`, `'delivered'`, `'left_at_counter_third_party'`, `'not_delivered_issue'`)
   - `created_at` (TIMESTAMPTZ)

3. **`delivery_events`** (Histórico auditável de ocorrências):
   - `id` (UUID, PK)
   - `delivery_id` (UUID, FK -> `deliveries`)
   - `status` (TEXT)
   - `observation` (TEXT — ex.: *"Deixado no balcão com Maria"* ou *"Não entregue: embalagem aberta"*)
   - `photo_url` (TEXT — caminho no bucket `delivery-photos` do Supabase Storage)
   - `created_at` (TIMESTAMPTZ)

4. **`push_subscriptions`** (Assinaturas Web Push vinculadas ao usuário ou à entrega):
   - `id` (UUID, PK)
   - `user_id` (UUID, nullable)
   - `delivery_id` (UUID, FK -> `deliveries`, nullable)
   - `endpoint` (TEXT, UNIQUE)
   - `p256dh` (TEXT)
   - `auth` (TEXT)
   - `created_at` (TIMESTAMPTZ)

---

## 4. MÓDULO 1: CADASTRO CONVERSACIONAL EM EFEITO CASCATA (CLIENT-SIDE STATE MACHINE)

Implemente uma tela de cadastro em formato de **chat interativo guiado (estilo assistente inteligente)** usando uma máquina de estados local em TypeScript (sem depender de API externa de LLM), combinando **botões pré-definidos** e campos de texto apenas quando necessário:

### Árvore de Decisão do Endereço:
1. **Pergunta 1 — Tipo de local:** *"Onde você vai receber suas entregas?"*
   - Botões: `[ Casa individual ]` `[ Condomínio / Prédio ]` `[ Vila / Quintal ]` `[ Sítio / Parque ]` `[ Comércio / Trabalho ]`
2. **Pergunta 2 — Endereço Principal:** Busca automática via ViaCEP + número principal da entrada e referência.
3. **Ramificação em Cascata (Passo 3):**
   - **Se `[ Casa individual ]`:**
     - Pergunta: *"É casa única no terreno ou tem complemento?"*
     - Botões: `[ Casa única ]` `[ Tem complemento (Fundos, Sobrado, Casa B...) ]` -> Se sim, abre campo de texto.
   - **Se `[ Condomínio / Prédio ]`:**
     - Pergunta: *"Esse condomínio possui blocos ou torres?"*
     - Botões: `[ Não tem bloco ]` `[ Sim, tem bloco/torre ]`
       - Se `[ Não tem bloco ]` -> Pula bloco e pergunta direto: *"Qual o número do apartamento?"*
       - Se `[ Sim, tem bloco/torre ]` -> Pergunta *"Qual o bloco ou torre?"* -> Depois pergunta *"Qual o número do apartamento?"*
     - Pergunta seguinte: *"Se você não estiver, onde podemos deixar?"*
     - Botões: `[ Portaria / Zelador ]` `[ Armário / Locker ]` `[ Somente em mãos ]`
   - **Se `[ Vila / Quintal ]`:**
     - Pergunta: *"Como é organizado o acesso interno?"*
     - Botões: `[ Quintal com várias casas ]` `[ Vila simples ]` `[ Vila dentro de outra vila ]`
     - Desdobra em sequência apenas os campos aplicáveis: *Nome/Nº da Vila principal* -> (se vila interna) *Nome/Nº da Vila interna* -> *Número/Identificação da Casa* -> *Quem pode receber se você não estiver (ex: Vizinho Casa 1)?*
   - **Se `[ Sítio / Parque ]`:**
     - Pergunta: *"Como o entregador localiza sua unidade dentro do Sítio/Parque?"*
     - Botões: `[ Por Quadra e Lote ]` `[ Por Nome/Número do Sítio ou Casa ]` `[ Portaria / Guarita Central ]`
     - Desdobra os campos de identificação interna + referência de entrada.
   - **Se `[ Comércio / Trabalho ]`:**
     - Pergunta: *"Qual o nome da loja/empresa e setor ou balcão de recebimento?"*
4. **Confirmação Final:** Exibe um cartão de resumo formatado exatamente como aparecerá para o entregador, com botões `[ Confirmar Endereço ]` e `[ Refazer ]`.

---

## 5. MÓDULO 2: FLUXO DO ENTREGADOR (LEITURA QR CODE -> REGISTRO RÁPIDO)

- **Rota:** `/e/:qr_token` (acessível via leitura de QR Code pela câmera nativa do celular ou leitor integrado no PWA).
- **Tela do Entregador:**
  1. Exibe destaque com nome do cliente, endereço formatado e instruções especiais (ex.: *"Condomínio Solar — Apto 302 (Sem bloco) | Pode deixar na Portaria"*).
  2. **Botões de Status Rápido (cores semânticas):**
     - Verde: `Entregue ao destinatário`
     - Laranja: `Deixado no balcão / Portaria / Terceiro`
     - Vermelho: `Não entregue (Avaria / Produto aberto / Ausente)`
  3. **Campo de Observação Rápida + Chips Sugeridos:** Ex.: `[ Deixado no balcão com... ]`, `[ Recebido na portaria por... ]`, `[ Embalagem violada/aberta ]`.
  4. **Captura e Compressão de Foto:** Input de câmera (`capture="environment"`), comprimindo a imagem no navegador (`canvas` para JPEG ~400KB, max 1280px) antes do upload para o Supabase Storage.
  5. **Envio:** Salva foto -> Cria registro em `delivery_events` -> Atualiza `deliveries.current_status` -> Aciona Edge Function de notificação.

---

## 6. MÓDULO 3: RASTREIO DO CLIENTE, PWA PUSH & FALLBACK WHAPI.CLOUD

- **Rota:** `/rastreio/:qr_token`
- **Comportamento PWA e Notificações:**
  1. No Android / Desktop: Exibe botão destacado *"Ativar notificações em tempo real"* solicitando permissão Web Push e salvando `PushSubscription` no Supabase.
  2. No iOS (detecção via User-Agent): Verifica se está rodando em modo `standalone` (`window.navigator.standalone`). Se não estiver, exibe banner visual instruindo: *"No iPhone, toque em Compartilhar -> Adicionar à Tela de Início para ativar alertas gratuitos"*.
- **Edge Function `notify-delivery-update`:**
  1. Busca todas as `push_subscriptions` vinculadas à entrega/usuário e dispara Web Push com título, mensagem (ex.: *"Sua entrega está no balcão com Maria"*), ícone e URL de abertura (`/rastreio/:qr_token`).
  2. **Fallback Automático via Whapi.Cloud:** Se não existir nenhuma `push_subscription` ativa para aquela entrega (ex.: usuário de iPhone que não instalou o PWA) e houver `customer_whatsapp`, envia mensagem via endpoint da **Whapi.Cloud** (`POST https://gate.whapi.cloud/messages/text` usando `WHAPI_TOKEN` via variável de ambiente) contendo o status, a observação do entregador e o link para ver a foto do comprovante.

---

## 7. ENTREGÁVEIS ESPERADOS AGORA

1. Estrutura completa de pastas do projeto (Frontend Vite React TS + Supabase Functions + SQL Migrations).
2. Script SQL completo das tabelas, índices e bucket de Storage.
3. Código completo da máquina de estados do **Cadastro Conversacional em Cascata** (componente React funcional e estilizado).
4. Código completo da tela do **Entregador (`/e/:qr_token`)** com compressão de imagem no cliente.
5. Código do **Service Worker** e da **Edge Function `notify-delivery-update`** integrando Web Push + fallback Whapi.Cloud + rota `/health`.