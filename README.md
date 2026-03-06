# KaizenComm

![Next.js](https://img.shields.io/badge/Next.js-16.1.6-black)
![React](https://img.shields.io/badge/React-19-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-green)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-cyan)
![License](https://img.shields.io/badge/license-private-red)

Sistema de comunicacao anonima entre alunos e gestores do **Kaizen Fight** — permitindo que alunos enviem feedbacks, sugestoes e reclamacoes sem expor sua identidade, mantendo um canal de dialogo real com a gestao do estudio.

---

## Sobre

O **KaizenComm** nasceu da filosofia Kaizen — melhoria continua. O objetivo e criar um canal seguro onde alunos possam se expressar livremente sem medo de exposicao, e gestores possam responder, resolver problemas e acompanhar a satisfacao da academia em tempo real.

**Como funciona:**

- O aluno acessa a pagina de feedback (via QR Code ou link direto)
- Preenche seu nivel de satisfacao, categoria e mensagem
- Informa seu e-mail — que e **imediatamente criptografado** antes de ser salvo
- Recebe um link anonimo para acompanhar a conversa
- O gestor visualiza o feedback no dashboard e responde
- O aluno recebe a resposta por e-mail sem que o gestor veja o endereco em texto claro

---

## Funcionalidades

- Feedback anonimo com nivel de satisfacao (1 a 5 estrelas)
- Categorizacao de feedbacks: equipamento, atendimento, limpeza, horarios, professores, sugestao, outro
- Chat entre aluno (anonimo) e gestor
- Criptografia AES-256-CBC do e-mail do aluno
- Notificacao por e-mail ao aluno quando o gestor responde (via Resend)
- Dashboard do gestor com metricas e filtros por status
- Gerenciamento do ciclo de vida da conversa (aberta > ativa > aguardando > resolvida > encerrada)
- Avaliacao final do aluno apos resolucao (follow-up)
- Autenticacao segura de gestores com NextAuth
- Middleware de protecao automatica do dashboard
- Seed para criacao do primeiro gestor

---

## Stack

| Tecnologia      | Versao   | Uso                                      |
|-----------------|----------|------------------------------------------|
| Next.js         | 16.1.6   | Framework principal (App Router)         |
| React           | 19.2.3   | Interface de usuario                     |
| TailwindCSS     | 4        | Estilizacao                              |
| shadcn/ui       | 3.8.5    | Componentes de UI                        |
| MongoDB         | Atlas    | Banco de dados                           |
| Mongoose        | 9.2.4    | ODM para MongoDB                         |
| NextAuth        | 4.24.13  | Autenticacao de gestores                 |
| bcryptjs        | 3.0.3    | Hash de senhas                           |
| Resend          | 6.9.3    | Envio de e-mails transacionais           |
| Node.js crypto  | nativo   | Criptografia AES-256-CBC do e-mail       |
| lucide-react    | 0.577.0  | Icones                                   |

---

## Arquitetura

Fluxo principal do sistema:

```
Aluno
  |
  | (acessa via QR Code ou link)
  v
/feedback
  |
  | preenche: satisfacao, categoria, mensagem, e-mail
  | e-mail e criptografado (AES-256-CBC) antes de salvar
  v
MongoDB
  |
  | conversa criada com status "open"
  | anonymousId gerado (UUID v4)
  v
/feedback/chat/[id]          <-- aluno acompanha pelo anonymousId
  |
  | (gestor verifica dashboard)
  v
/dashboard/conversations     <-- gestor autenticado
  |
  | gestor le feedback e responde
  | status muda para "active" / "waiting_student"
  v
Resend (API de e-mail)
  |
  | e-mail descriptografado APENAS no momento do envio
  | nunca exposto no dashboard ou nos logs
  v
Aluno recebe e-mail com a resposta
  |
  | aluno responde via chat ou avalia (follow-up)
  v
status: "resolved" --> "closed"
```

---

## Estrutura do Projeto

```
kaizen-comm/
├── scripts/
│   └── seed.js                          # Cria o primeiro gestor no banco
├── src/
│   ├── app/
│   │   ├── actions/                     # Server Actions (logica de negocio)
│   │   │   ├── createConversation.js    # Cria conversa anonima
│   │   │   ├── sendMessage.js           # Envia mensagem (aluno ou gestor)
│   │   │   ├── closeConversation.js     # Encerra conversa
│   │   │   ├── resolveConversation.js   # Marca como resolvida
│   │   │   ├── sendFollowUp.js          # Avaliacao final do aluno
│   │   │   ├── getConversationMessages.js
│   │   │   └── getConversationForManager.js
│   │   ├── api/
│   │   │   └── auth/[...nextauth]/
│   │   │       └── route.js             # Handler do NextAuth
│   │   ├── dashboard/                   # Area do gestor (protegida)
│   │   │   ├── login/page.js            # Pagina de login
│   │   │   ├── page.js                  # Metricas e resumo
│   │   │   ├── layout.js                # Layout do dashboard
│   │   │   ├── DashboardShell.jsx       # Container principal
│   │   │   └── conversations/
│   │   │       ├── page.js              # Lista de conversas
│   │   │       ├── ConversationListPage.jsx
│   │   │       └── [id]/
│   │   │           ├── page.js          # Detalhe da conversa
│   │   │           └── ConversationDetail.jsx
│   │   ├── feedback/                    # Area do aluno (publica)
│   │   │   ├── page.js                  # Formulario de feedback
│   │   │   ├── layout.js
│   │   │   └── chat/[id]/
│   │   │       ├── page.js              # Chat anonimo
│   │   │       ├── ChatPageClient.jsx
│   │   │       └── AnonRedirector.jsx   # Redireciona pelo anonymousId
│   │   ├── layout.js                    # Layout raiz
│   │   ├── page.js                      # Pagina inicial
│   │   └── globals.css
│   ├── components/
│   │   ├── ChatBox.jsx                  # Container do chat
│   │   ├── MessageBubble.jsx            # Balao de mensagem
│   │   ├── ConversationList.jsx         # Lista de conversas
│   │   ├── RatingStars.jsx              # Avaliacao em estrelas
│   │   ├── StatusBadge.jsx              # Badge de status
│   │   └── ui/                          # Componentes shadcn/ui
│   │       ├── button.jsx
│   │       ├── card.jsx
│   │       ├── input.jsx
│   │       ├── textarea.jsx
│   │       ├── badge.jsx
│   │       ├── label.jsx
│   │       ├── select.jsx
│   │       ├── separator.jsx
│   │       └── avatar.jsx
│   ├── lib/
│   │   ├── mongodb.js                   # Conexao com MongoDB (singleton)
│   │   ├── crypto.js                    # Criptografia AES-256-CBC de e-mails
│   │   ├── email.js                     # Envio de e-mails via Resend
│   │   └── utils.js                     # Utilitarios gerais (cn, etc.)
│   ├── models/
│   │   ├── User.js                      # Gestores do sistema
│   │   ├── Conversation.js              # Conversas/feedbacks
│   │   ├── Message.js                   # Mensagens do chat
│   │   └── FollowUp.js                  # Avaliacao final
│   └── middleware.js                    # Protecao do dashboard via NextAuth
├── .env.local                           # Variaveis de ambiente (nao versionar)
├── package.json
└── README.md
```

---

## Configuracao do Ambiente

### Pre-requisitos

- Node.js 20 ou superior
- npm 10 ou superior
- Conta no MongoDB Atlas (ou instancia local do MongoDB)
- Conta no Resend (para envio de e-mails)

### Clone e instalacao

```bash
git clone <url-do-repositorio>
cd kaizen-comm
npm install
```

### Variaveis de ambiente

Crie o arquivo `.env.local` na raiz do projeto com o seguinte conteudo:

```env
MONGODB_URI=
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000
EMAIL_ENCRYPTION_KEY=
RESEND_API_KEY=
```

| Variavel               | Descricao                                         | Exemplo                                                          |
|------------------------|---------------------------------------------------|------------------------------------------------------------------|
| `MONGODB_URI`          | String de conexao MongoDB Atlas ou local          | `mongodb+srv://user:pass@cluster.mongodb.net/kaizen-comm`        |
| `NEXTAUTH_SECRET`      | Segredo JWT para NextAuth (minimo 32 caracteres)  | `aB3xZ9...` (gerado com openssl — veja abaixo)                  |
| `NEXTAUTH_URL`         | URL base da aplicacao                             | `http://localhost:3000`                                          |
| `EMAIL_ENCRYPTION_KEY` | Chave AES-256 em formato hex (64 caracteres)      | `a1b2c3...` (gerado com node crypto — veja abaixo)              |
| `RESEND_API_KEY`       | API key do Resend para envio de e-mails           | `re_xxxxxxxxxxxxxxxxxxxx`                                        |

### Como gerar NEXTAUTH_SECRET

```bash
openssl rand -base64 32
```

Cole o resultado no `.env.local`:

```env
NEXTAUTH_SECRET="resultado-aqui"
```

### Como gerar EMAIL_ENCRYPTION_KEY

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Isso gera uma string hexadecimal de 64 caracteres. Cole no `.env.local`:

```env
EMAIL_ENCRYPTION_KEY="64-caracteres-hexadecimais-aqui"
```

### Exemplo de .env.local completo

```env
MONGODB_URI="mongodb+srv://usuario:senha@cluster0.xxxxx.mongodb.net/kaizen-comm"
NEXTAUTH_SECRET="sua-chave-secreta-gerada-com-openssl-min-32-chars"
NEXTAUTH_URL=http://localhost:3000
EMAIL_ENCRYPTION_KEY="64-caracteres-hexadecimais-gerados-com-node-crypto"
RESEND_API_KEY="re_sua_api_key_aqui"
```

**Atencao:** nunca versione o arquivo `.env.local`. Ele ja esta listado no `.gitignore`.

---

## Banco de Dados

### Criando o primeiro gestor (seed)

O script de seed cria o gestor padrao no banco de dados. Execute uma unica vez apos configurar o `MONGODB_URI`:

```bash
node scripts/seed.js
```

O script le automaticamente o `.env.local`. A saida esperada:

```
Connecting to MongoDB...
Connected.
Manager created successfully:
  Email : nicolas@kaizenfight.com
  Senha : kaizen123
  Role  : manager
```

**Importante:** altere a senha do gestor imediatamente apos o primeiro acesso.

Se o usuario ja existir no banco, o script encerra sem duplicar:

```
User "nicolas@kaizenfight.com" already exists. Skipping creation.
```

---

## Rodando o Projeto

```bash
npm run dev
```

Acesse em `http://localhost:3000`.

| Caminho            | Descricao                       |
|--------------------|---------------------------------|
| `/feedback`        | Formulario de feedback do aluno |
| `/dashboard/login` | Login do gestor                 |
| `/dashboard`       | Painel do gestor                |

---

## Configuracao do Resend

O Resend e o servico de e-mail transacional usado para notificar os alunos quando o gestor responde.

### Passo a passo

1. Crie uma conta gratuita em [resend.com](https://resend.com)
2. No painel, va em **Domains** e adicione seu dominio (ex: `kaizenfight.com`)
3. Siga as instrucoes para adicionar os registros DNS (TXT, MX) no seu provedor de dominio
4. Aguarde a verificacao (geralmente alguns minutos)
5. Va em **API Keys** e clique em **Create API Key**
6. Copie a chave gerada (comeca com `re_`) e adicione ao `.env.local`:

```env
RESEND_API_KEY="re_sua_chave_aqui"
```

**Plano gratuito:** ate 3.000 e-mails/mes e 100 e-mails/dia — suficiente para o MVP.

---

## Seguranca e Anonimato

O anonimato do aluno e garantido por design, nao por politica.

### Como o e-mail e protegido

1. O aluno informa o e-mail no formulario de feedback
2. Antes de qualquer persistencia, o e-mail e criptografado com **AES-256-CBC** usando a `EMAIL_ENCRYPTION_KEY`
3. O banco de dados armazena apenas o texto cifrado no formato `iv_hex:ciphertext_hex`
4. O e-mail em texto claro **nunca e salvo** no banco, **nunca aparece** no dashboard e **nunca e logado**
5. A descriptografia ocorre **somente no momento do envio do e-mail** de notificacao, dentro de uma Server Action no backend

### O que o gestor ve

- O texto do feedback do aluno
- Nivel de satisfacao (1-5 estrelas)
- Categoria do feedback
- Historico de mensagens do chat
- Status e historico da conversa

O gestor **nao ve** o e-mail do aluno em nenhum momento.

### Identificador anonimo

Cada conversa recebe um `anonymousId` (UUID v4) gerado no servidor. Esse ID e o unico vinculo entre o aluno e sua conversa — sem revelar identidade.

---

## Estados da Conversa

```
[aluno envia feedback]
         |
         v
      OPEN (aberta)
         |
[gestor abre a conversa]
         |
         v
     ACTIVE (ativa)
         |
[gestor envia resposta]
         |
         v
 WAITING_STUDENT (aguardando aluno)
         |
        / \
       /   \
      v     v
  ACTIVE  RESOLVED (resolvida)
               |
  [gestor ou aluno encerra]
               |
               v
          CLOSED (encerrada)
```

| Status             | Descricao                                                |
|--------------------|----------------------------------------------------------|
| `open`             | Feedback recebido, aguardando primeiro contato do gestor |
| `active`           | Gestor esta respondendo                                  |
| `waiting_student`  | Gestor respondeu, aguardando retorno do aluno            |
| `resolved`         | Conversa marcada como resolvida pelo gestor              |
| `closed`           | Conversa encerrada definitivamente                       |

---

## Rotas

### Publicas (aluno)

| Rota                   | Metodo | Descricao                                  |
|------------------------|--------|--------------------------------------------|
| `/`                    | GET    | Pagina inicial                             |
| `/feedback`            | GET    | Formulario de feedback anonimo             |
| `/feedback/chat/[id]`  | GET    | Chat do aluno (acesso via anonymousId)     |

### Protegidas (gestor autenticado)

| Rota                            | Metodo | Descricao                          |
|---------------------------------|--------|------------------------------------|
| `/dashboard/login`              | GET    | Pagina de login                    |
| `/dashboard`                    | GET    | Painel com metricas e resumo       |
| `/dashboard/conversations`      | GET    | Lista de todas as conversas        |
| `/dashboard/conversations/[id]` | GET    | Detalhe e chat de uma conversa     |

### API

| Rota                      | Metodo   | Descricao                             |
|---------------------------|----------|---------------------------------------|
| `/api/auth/[...nextauth]` | GET/POST | Handler de autenticacao do NextAuth   |

### Server Actions

| Action                      | Descricao                                             |
|-----------------------------|-------------------------------------------------------|
| `createConversation`        | Cria conversa anonima com mensagem inicial            |
| `sendMessage`               | Envia mensagem (aluno ou gestor)                      |
| `closeConversation`         | Encerra a conversa                                    |
| `resolveConversation`       | Marca conversa como resolvida                         |
| `sendFollowUp`              | Registra avaliacao final do aluno                     |
| `getConversationMessages`   | Busca historico de mensagens                          |
| `getConversationForManager` | Busca dados completos da conversa para o gestor       |
