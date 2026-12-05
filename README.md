# 🚚 QR Entrega

Sistema PWA de rastreio e comprovante de entrega em tempo real via QR Code.

## 📋 Stack Tecnológica

- **Frontend:** React 18 + TypeScript + Vite
- **Styling:** Tailwind CSS
- **Backend:** Supabase (PostgreSQL, Auth, Storage, Edge Functions)
- **PWA:** vite-plugin-pwa + Workbox
- **Notificações:** Web Push API + fallback Whapi.Cloud
- **Icons:** Lucide React

## 🚀 Início Rápido

### Pré-requisitos

- Node.js 18+ 
- npm ou yarn
- Conta Supabase
- Conta Whapi.Cloud (para fallback WhatsApp)

### Instalação

```bash
# Clone o repositório
git clone https://github.com/rikardofla22/qrcodeentrega.git
cd qrcodeentrega

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp .env.local.example .env.local
# Edite .env.local com suas credenciais
```

### Configuração do Supabase

1. Crie um projeto no [Supabase](https://supabase.com)
2. Copie a URL e a chave anônima para `.env.local`
3. Execute as migrations SQL em `supabase/migrations/`
4. Configure o bucket `delivery-photos` no Storage

### Gerar Chaves VAPID

```bash
npx web-push generate-vapid-keys
```

Adicione a chave pública no `.env.local` e a privada nos Secrets do Supabase.

### Executar em Desenvolvimento

```bash
npm run dev
```

Acesse: `http://localhost:5173`

### Build para Produção

```bash
npm run build
npm run preview
```

## 📁 Estrutura do Projeto

```
├── src/
│   ├── routes/           # Páginas/rotas
│   ├── components/       # Componentes React
│   │   ├── ui/          # Componentes base
│   │   ├── onboarding/  # Fluxo de cadastro
│   │   └── delivery/    # Tela do entregador
│   ├── flows/           # Máquinas de estado
│   ├── hooks/           # Custom hooks
│   ├── services/        # Integração Supabase
│   ├── types/           # TypeScript types
│   └── utils/           # Funções utilitárias
├── public/              # Assets estáticos
├── supabase/
│   ├── migrations/      # SQL migrations
│   └── functions/       # Edge Functions
│       ├── health/      # Keep-alive
│       └── notify-delivery-update/  # Notificações
└── AGENTS.md            # Regras de arquitetura
```

## 🎯 Funcionalidades

### Fase 0: Setup Inicial ✅
- [x] Projeto inicializado
- [x] Dependências instaladas
- [x] Estrutura de pastas criada
- [x] Configuração PWA básica

### Fase 1: Backend (Em Breve)
- [ ] Migrations SQL
- [ ] RLS policies
- [ ] Storage configurado
- [ ] Edge Functions

### Fase 2: Cadastro Conversacional (Em Breve)
- [ ] Flow machine de endereços
- [ ] Interface em cascata
- [ ] Integração ViaCEP

### Fase 3: Fluxo do Entregador (Em Breve)
- [ ] Leitura de QR Code
- [ ] Captura e compressão de foto
- [ ] Registro de status

### Fase 4: Rastreio do Cliente (Em Breve)
- [ ] Timeline de eventos
- [ ] Web Push subscription
- [ ] Banner iOS

## 📱 PWA Features

- ✅ Instalável em Android, iOS e Desktop
- ✅ Funciona offline (cache de assets)
- ✅ Notificações push em tempo real
- ✅ Ícones e tema customizados
- ✅ Service Worker automático

## 🔐 Segurança

- RLS (Row Level Security) em todas as tabelas
- Autenticação via Supabase Auth
- Tokens JWT para API
- HTTPS obrigatório
- Sanitização de inputs

## 📄 Licença

Este projeto é privado e proprietário.

## 👥 Autores

- Desenvolvido para sistema de entregas com QR Code

---

**Status:** Em Desenvolvimento (Fase 0 Completa)
