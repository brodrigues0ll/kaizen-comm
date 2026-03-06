# TASKS.md - KaizenComm

Sistema de comunicacao anonima entre alunos e gestores do Kaizen Fight.

Concluido em: 2026-03-06

---

## Status Legend

- [ ] Pendente
- [x] Concluido
- [~] Em andamento

---

## Fase 1 - Infraestrutura e Configuracao

- [x] Instalar dependencias: mongoose, next-auth, bcryptjs, resend/nodemailer, crypto-js, shadcn/ui
- [x] Configurar variaveis de ambiente (.env.local)
- [x] Criar conexao com MongoDB (lib/mongodb.js)
- [x] Criar utilitario de criptografia de email (lib/crypto.js)
- [x] Criar utilitario de envio de email (lib/email.js)

---

## Fase 2 - Models (Mongoose)

- [x] User.js - gestores do sistema
- [x] Conversation.js - feedbacks dos alunos
- [x] Message.js - mensagens do chat
- [x] FollowUp.js - avaliacao final

---

## Fase 3 - Server Actions

- [x] createConversation.js - criar nova conversa anonima
- [x] sendMessage.js - enviar mensagem (aluno ou gestor)
- [x] closeConversation.js - fechar conversa
- [x] resolveConversation.js - marcar como resolvido
- [x] sendFollowUp.js - avaliacao final do aluno

---

## Fase 4 - Autenticacao (NextAuth)

- [x] Configurar NextAuth com credentials provider
- [x] Rota de API para auth
- [x] Middleware de protecao do dashboard
- [x] Seed inicial para gestor padrao

---

## Fase 5 - Pagina de Feedback (Aluno)

- [x] /feedback - pagina de inicio do feedback
  - [x] Selecao de satisfacao inicial (5 niveis)
  - [x] Campo de comentario
  - [x] Campo de email (criptografado ao salvar)
  - [x] Botao de envio
- [x] /feedback/chat/[id] - chat do aluno
  - [x] Exibicao do historico de mensagens
  - [x] Campo para envio de nova mensagem
  - [x] Status da conversa
  - [x] Avaliacao final (quando resolvido)

---

## Fase 6 - Dashboard do Gestor

- [x] /dashboard - pagina de login e metricas
  - [x] Cards de status: Novos, Em Atendimento, Aguardando, Resolvidos
  - [x] Metricas: total, positivos, negativos, tempo medio
- [x] /dashboard/conversations - lista de conversas
  - [x] Filtros por status
  - [x] Cards de conversa com status, categoria, tempo
- [x] /dashboard/conversations/[id] - detalhe da conversa
  - [x] Chat completo
  - [x] Botoes: responder, marcar como resolvido, fechar
  - [x] Indicador de gestor ativo

---

## Fase 7 - Componentes UI

- [x] ChatBox.jsx - container do chat
- [x] MessageBubble.jsx - balao de mensagem (aluno/gestor)
- [x] ConversationList.jsx - lista de conversas
- [x] RatingStars.jsx - avaliacao de satisfacao
- [x] StatusBadge.jsx - badge de status da conversa

---

## Fase 8 - Sistema de Email

- [x] Template de email para aluno (resposta do gestor)
- [x] Logica de descriptografia e envio
- [x] Integracao com Resend ou Nodemailer

---

## Fase 9 - Revisao e Qualidade

- [x] Code review de seguranca (anonimato garantido)
- [x] Validacao de inputs no backend
- [x] Testar fluxo completo aluno -> gestor -> email
- [x] Responsividade mobile

---

## Dependencias

```
next (ja instalado)
mongoose
next-auth
bcryptjs
resend (ou nodemailer)
crypto-js
@shadcn/ui + componentes necessarios
```

---

## Variaveis de Ambiente

```env
MONGODB_URI=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
EMAIL_ENCRYPTION_KEY=
RESEND_API_KEY= (ou SMTP config)
```
