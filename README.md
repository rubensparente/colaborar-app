# Colaborar Corporativo

Sistema de rede social corporativa desenvolvido como projeto para apresentação no **Hackathon do Treinamento Fullstack da Capacitação TIC-HUB 12 do iRede**.

A proposta do projeto é oferecer uma plataforma interna de comunicação e integração entre usuários de uma organização, permitindo publicações no feed, interação social, chat em tempo real, gestão por unidades, administração de usuários, moderação de conteúdo e recursos de acessibilidade.

O sistema foi construído como um MVP funcional, com foco em usabilidade, organização visual, controle administrativo e experiência inclusiva para diferentes perfis de usuários.

---

## Desenvolvedor

**Rubens Cadete Parente**

---

## Tecnologias utilizadas

### Backend

- Node.js
- TypeScript
- Express
- Prisma ORM
- SQLite
- JWT para autenticação
- Zod para validação de dados
- Multer para upload de arquivos
- Socket.IO para comunicação em tempo real

### Frontend

- Vue 3
- Vite
- Pinia
- Vue Router
- Axios
- Socket.IO Client
- CSS customizado responsivo

---

## Funcionalidades principais

### Autenticação

- Cadastro de usuários
- Login com e-mail e senha
- Sessão autenticada com JWT
- Carregamento automático do usuário logado
- Tratamento de sessão expirada ou usuário inexistente
- Tratamento controlado de erro `UnauthorizedError`, sem interromper o servidor
- Redirecionamento automático para login quando necessário
- Fluxo de aprovação de cadastro pelo administrador

### Aprovação de cadastro

Quando um novo usuário realiza o cadastro, o acesso não é liberado imediatamente.

O sistema registra o usuário como **aguardando aprovação** e exibe uma mensagem informando que ele só poderá acessar a plataforma após a liberação do administrador.

No painel administrativo, o administrador consegue visualizar os usuários pendentes e aprovar o acesso. Após a aprovação, o usuário passa a conseguir realizar login normalmente.

Quando o usuário tenta fazer login antes da aprovação, o sistema exibe uma mensagem informando que o cadastro está pendente e que é necessário aguardar a liberação do administrador.

---

## Usuários e perfil

- Perfil individual de usuário
- Exibição de nome, foto, bio e unidade
- Edição do próprio perfil
- Upload de foto de perfil
- Alteração de unidade vinculada ao usuário
- Visualização de publicações do usuário
- Contadores de publicações, seguidores e seguindo
- Perfil com layout premium, capa superior, avatar destacado e cards de estatísticas

---

## Feed de publicações

- Feed com publicações em ordem cronológica
- Cards de publicações com visual premium
- Exibição de autor, data, público da publicação e conteúdo
- Suporte a texto, imagem e vídeo
- Curtidas
- Comentários
- Compartilhamento de publicação pelo chat
- Denúncia de publicação para moderação
- Exclusão de publicação pelo autor ou administrador
- Edição de publicação pelo autor ou administrador
- Ocultação de publicação denunciada pela moderação administrativa

---

## Criar publicação

- Criação de publicação em card suspenso no centro da tela
- Feed permanece visível ao fundo durante a criação
- Campo de texto com contador de caracteres
- Upload opcional de imagem ou vídeo
- Escolha de visibilidade:
  - Público
  - Direcionado a unidades
- Seleção de unidades por chips
- Botão de limpar formulário
- Botão de publicar com estado desabilitado quando o conteúdo está vazio
- Layout premium com sombra, bordas suaves e animação

---

## Comentários

- Criação de comentários em publicações
- Exibição dos comentários no card da publicação
- Edição de comentário pelo autor ou administrador
- Exclusão de comentário pelo autor ou administrador
- Formulário de edição diretamente no card

---

## Seguir usuários

- Solicitação para seguir outro usuário
- Usuário precisa aceitar a solicitação
- Listagem de solicitações recebidas
- Aceitar ou recusar solicitações
- Indicação discreta de usuários para seguir
- Acesso ao perfil de usuários pelo feed e pelos cards superiores

---

## Stories / atalhos de usuários

- Lista superior com usuários ativos no feed
- Avatares em formato circular com borda destacada
- Clique no avatar abre o perfil do usuário correspondente

---

## Chat

- Chat individual entre usuários
- Chat em grupo
- Criação de grupo
- Adição de membros ao grupo
- Exibição de membros da conversa
- Mensagens em tempo real com Socket.IO
- Links enviados nas mensagens aparecem clicáveis
- Compartilhamento de publicações diretamente pelo chat

---

## Administração

Área administrativa disponível para usuários com perfil de administrador.

Recursos disponíveis:

- Dashboard administrativo
- Gestão de usuários
- Aprovação de novos cadastros
- Gestão de unidades
- Ativar e inativar unidades
- Vincular usuários a unidades
- Fila de moderação
- Visualização de denúncias
- Logs administrativos

O acesso ao Admin aparece no menu do usuário quando o usuário logado é administrador.

---

## Unidades

- Cadastro de unidades
- Listagem de unidades
- Ativação e inativação
- Vinculação de usuários a unidades
- Publicações direcionadas a unidades específicas
- Cadastro de usuário com escolha de unidade

---

## Moderação

### Ocultação de publicações denunciadas

Quando o administrador marca uma denúncia como **removida**, o sistema oculta a publicação denunciada do feed e dos perfis, mas não apaga o registro do banco de dados.

Esse comportamento preserva a rastreabilidade da ação, mantém o histórico da denúncia e registra a atuação administrativa nos logs do sistema.

Recursos de moderação:

- Usuários podem denunciar publicações
- Administradores podem visualizar denúncias
- Status de moderação
- Publicações denunciadas podem ser ocultadas pelo administrador
- Ao marcar uma denúncia como removida, a publicação deixa de aparecer no feed
- A publicação não é apagada do banco, preservando rastreabilidade
- Ações administrativas registradas em logs

---

## Menu e interface

- Navbar superior profissional
- Menu principal com Feed, Perfil e Chat
- Menu do usuário ao clicar no avatar/nome
- Para administrador, o menu exibe:
  - Admin
  - Sair
- Para usuário comum, o menu exibe:
  - Sair
- Botão de sair removido da barra principal e concentrado no menu do usuário
- Ícones com estilo moderno
- Layout responsivo para telas menores

---

## Acessibilidade

O sistema possui recursos de acessibilidade na barra superior:

- Aumentar fonte
- Alto contraste
- Tema claro/escuro
- Leitura por voz ao passar o mouse

A leitura por voz funciona em:

- Botões
- Links
- Campos de formulário
- Títulos
- Parágrafos
- Textos do feed
- Comentários
- Cards
- Bio do perfil
- Stories
- Textos do formulário de criação de publicação

Os botões de acessibilidade usam apenas ícones, com `title`, `aria-label` e estado visual ativo.

---

## Uploads

O sistema aceita upload de:

- Imagens
- Vídeos
- Avatar do usuário

Os arquivos são armazenados na pasta de uploads configurada no backend.

---

## Estrutura do projeto

```txt
colaborar-app/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── config/
│   │   ├── logs/
│   │   ├── middleware/
│   │   ├── modules/
│   │   └── utils/
│   └── uploads/
│
└── frontend/
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   ├── router/
    │   ├── store/
    │   ├── utils/
    │   └── views/
    └── public/
```

---

## Como executar com Docker

O projeto possui configuração com Docker para facilitar a execução do backend e do frontend em ambiente local.

### Pré-requisitos

Antes de iniciar, tenha instalado:

- Docker
- Docker Compose

### Subir o projeto com Docker

Na raiz do projeto, execute:

```bash
docker compose up --build
```

Esse comando irá construir e iniciar os containers do backend e do frontend.

### Acessar o sistema

Após subir os containers, acesse:

```txt
Frontend: http://localhost:5173
Backend:  http://localhost:3333
```

### Rodar em segundo plano

```bash
docker compose up -d --build
```

### Parar os containers

```bash
docker compose down
```

### Recriar banco, migrations e seed dentro do container

Caso seja necessário recriar ou atualizar o banco de dados, execute os comandos no container do backend:

```bash
docker compose exec backend npx prisma generate
docker compose exec backend npx prisma migrate dev --name init
docker compose exec backend npm run seed
```

### Visualizar logs

```bash
docker compose logs -f
```

Para visualizar apenas o backend:

```bash
docker compose logs -f backend
```

Para visualizar apenas o frontend:

```bash
docker compose logs -f frontend
```

---

## Como executar sem Docker

### 1. Instalar dependências do backend

```bash
cd backend
npm install
```

### 2. Configurar o banco de dados

```bash
npx prisma generate
npx prisma migrate dev --name init
npm run seed
```

### 3. Rodar o backend

```bash
npm run dev
```

O backend roda em:

```txt
http://localhost:3333
```

### 4. Instalar dependências do frontend

Em outro terminal:

```bash
cd frontend
npm install
```

### 5. Rodar o frontend

```bash
npm run dev
```

O frontend roda em:

```txt
http://localhost:5173
```

---

## Usuários iniciais

Após executar o seed, podem ser usados os seguintes acessos:

### Administrador

```txt
E-mail: admin@social.com
Senha: 123456
```

### Usuário comum

```txt
E-mail: user@social.com
Senha: 123456
```

---

## Observações importantes

Se o banco de dados for apagado ou recriado, tokens antigos salvos no navegador podem deixar de funcionar.

Nesse caso, limpe o armazenamento local no console do navegador:

```js
localStorage.clear()
location.href = '/login'
```

---

## Observação sobre TypeScript e Seed

O `tsconfig.json` do backend usa `rootDir: "."` porque o projeto possui arquivos TypeScript tanto em `src/` quanto em `prisma/seed.ts`.

Isso evita erro de compilação ao executar comandos que incluem o seed do Prisma.

---

## Scripts úteis

### Backend

```bash
npm run dev
npx prisma generate
npx prisma migrate dev
npm run seed
```

### Frontend

```bash
npm run dev
npm run build
```

---

## Banco de dados

O projeto usa SQLite com Prisma.

Os papéis e status são armazenados como `String`, mantendo compatibilidade com SQLite.

Principais entidades:

- User
- Post
- Comment
- Like
- Follow
- FollowRequest
- Conversation
- Message
- ConversationParticipant
- Unit
- UserUnit
- PostUnit
- Report
- AuditLog

---

## Objetivo do projeto

O objetivo do projeto é apresentar uma solução de rede social corporativa interna para o contexto do **Hackathon do Treinamento Fullstack da Capacitação TIC-HUB 12 do iRede**.

A aplicação busca demonstrar, de forma prática, a integração entre frontend, backend, banco de dados, autenticação, comunicação em tempo real, administração, moderação e acessibilidade.

Como MVP, o sistema prioriza funcionalidades essenciais para comunicação organizacional, interação entre usuários e gestão administrativa, mantendo uma interface moderna, responsiva e inclusiva.

