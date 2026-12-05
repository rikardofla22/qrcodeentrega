# AGENTS.md — Regras do Projeto QR Entrega

Este arquivo define os padrões obrigatórios de arquitetura, organização de pastas, prevenção de duplicação de código e segurança para qualquer agente de IA ou desenvolvedor que altere este repositório.

---

## 1. Visão Geral e Princípios Fundamentais

- **Stack principal:** React + TypeScript + Vite (`vite-plugin-pwa`) + Tailwind CSS no frontend; Supabase (PostgreSQL, Auth, Storage, Edge Functions em Deno/TypeScript) no backend; Web Push (VAPID) + fallback Whapi.Cloud.
- **Idioma do código e comentários:** Código, tipos, nomes de variáveis/funções/tabelas e comentários técnicos em **inglês**; textos exibidos ao usuário final na interface em **português (pt-BR)**.
- **Mudanças cirúrgicas:** Altere apenas os arquivos necessários para a tarefa pedida. Não reescreva módulos intactos nem faça refatorações amplas sem solicitação.
- **Respeito ao ambiente:** Considere que o projeto pode rodar em máquinas modestas e planos gratuitos (Supabase Free, Whapi.Cloud sandbox). Evite dependências pesadas ou chamadas redundantes.

---

## 2. Organização de Pastas e Arquivos

Mantenha a separação estrita de responsabilidades entre UI, regras de negócio, acesso a dados e funções serverless:

```text
/
├── AGENTS.md
├── index.html
├── vite.config.ts
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── routes/                  # Páginas/telas de rota (ex.: /e/:qr_token, /rastreio/:qr_token, cadastro)
│   ├── components/              # Componentes visuais reutilizáveis e sem regra de negócio pesada
│   │   ├── ui/                  # Botões, badges de status, cartões, inputs base
│   │   ├── onboarding/          # Componentes do fluxo conversacional em cascata
│   │   └── delivery/            # Componentes da tela do entregador e comprovante
│   ├── flows/                   # Máquinas de estado e árvores de decisão (ex.: addressCascadeFlow.ts)
│   ├── hooks/                   # Hooks customizados (ex.: usePushSubscription, useImageCompression)
│   ├── services/                # Integrações externas e clientes (supabaseClient.ts, deliveryService.ts, whapiService.ts)
│   ├── types/                   # Interfaces e tipos TypeScript centralizados (delivery.ts, address.ts, push.ts)
│   └── utils/                   # Funções puras utilitárias (formatação de endereço, compressão, validadores)
├── public/
│   └── sw.js                    # Service Worker customizado (cache PWA + evento push + notificationclick)
└── supabase/
    ├── migrations/              # Scripts SQL versionados (tabelas, índices, RLS, bucket)
    └── functions/
        ├── health/              # Endpoint leve de keep-alive
        └── notify-delivery-update/ # Disparo Web Push + fallback Whapi.Cloud
        Regras de localização:

Nunca coloque chamadas diretas ao Supabase ou fetch externo dentro de componentes visuais (src/components/**); isole em src/services/** ou src/hooks/**.

Nunca duplique definições de tipos (interface/type); importe de src/types/**.

Mantenha arquivos focados (idealmente abaixo de ~250–300 linhas). Extraia subcomponentes ou helpers quando um arquivo crescer demais.

3. Regra Anti-Duplicação (DRY Pragmático)
Antes de criar qualquer função, componente, tipo ou consulta ao banco:

Busque no repositório primeiro: Verifique se já existe helper, componente de botão/badge, formatador de endereço ou utilitário de erro semelhante.

Centralize constantes e status: Status de entrega (pending, delivered, left_at_counter_third_party, not_delivered_issue), tipos de local (casa, condominio, vila_quintal, sitio_parque, comercio), cores semânticas e chips de observação devem existir em uma única fonte da verdade (src/types/delivery.ts ou src/constants/...), nunca espalhados por várias telas.

Reutilize formatação e compressão: A montagem de formatted_instructions do endereço e a compressão de imagem (canvas) devem existir em funções únicas em src/utils/**, usadas tanto no cadastro quanto na tela do entregador.

Não crie abstrações prematuras: Não invente factories, wrappers genéricos ou camadas extras para algo usado apenas uma vez. Só extraia para função/componente compartilhado quando houver 2 ou mais usos reais ou responsabilidade clara de isolamento.

4. Padrões de Programação (TypeScript & React)
Strict TypeScript: Não use any sem justificativa explícita; prefira tipos explícitos, unions literais e narrowing seguro.

Tratamento explícito de erros: Nunca deixe catch vazio ou promessas sem tratamento. Retorne/trate estados de loading, error e success na UI e registre logs claros sem vazar segredos.

Performance em mobile e redes instáveis:

Comprima fotos no cliente antes do upload para o Storage.

Evite re-renders desnecessários e listeners duplicados no Service Worker ou no banco.

Garanta feedback visual imediato ao tocar botões (estado desabilitado durante envio para evitar duplo clique / duplicidade de evento).

Migrations e SQL: Toda alteração de esquema de banco deve entrar como novo arquivo em supabase/migrations/ com nomes sequenciais (YYYYMMDDHHMMSS_descricao.sql).

5. Segurança Obrigatória
Zero segredos no frontend ou no Git: Nunca coloque tokens, chaves privadas VAPID, WHAPI_TOKEN ou SUPABASE_SERVICE_ROLE_KEY em código frontend ou arquivos versionados. Use variáveis de ambiente (import.meta.env.VITE_* apenas para chaves públicas seguras; secrets sensíveis ficam exclusivamente nas Supabase Edge Functions / ambiente do servidor).

Row Level Security (RLS): Nenhuma tabela nova no PostgreSQL deve ficar sem RLS habilitado. Revise políticas de SELECT, INSERT, UPDATE e DELETE para que usuários acessem apenas o que lhes compete.

Tokens e rotas públicas de entrega (/e/:qr_token e /rastreio/:qr_token):

Gere qr_token com alta entropia (nunca sequencial ou previsível).

Valide entradas e payload nas Edge Functions antes de processar.

Evite expor dados sensíveis desnecessários em rotas públicas se não forem exigidos para o fluxo.

Upload de fotos (Supabase Storage):

Valide tipo de arquivo (apenas imagens permitidas, ex.: image/jpeg, image/webp, image/png) e limite de tamanho.

Nomeie arquivos com identificadores únicos/seguros para evitar colisões ou sobrescrita indevida.

Integrações externas (ViaCEP, Web Push, Whapi.Cloud):

Aplique timeout/tratamento de falha para que uma queda do WhatsApp (Whapi.Cloud) não quebre o salvamento da ocorrência de entrega nem a notificação Push.

Sanitize/escape valores exibidos ou enviados em mensagens e não confie cegamente em dados vindos do cliente.

6. Checklist Antes de Finalizar Qualquer Alteração
[ ] A mudança ficou restrita ao escopo pedido e seguiu a estrutura de pastas?

[ ] Nenhuma lógica, tipo, constante ou utilitário foi duplicado?

[ ] Nenhum segredo ou chave privada foi exposto no código do cliente?

[ ] RLS, validação de entrada e tratamento de erro/loading foram considerados?

[ ] O projeto compila sem erros de TypeScript/build?