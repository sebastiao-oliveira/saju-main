# SAJUP — Sistema de Gestão Jurídica

Sistema web para o **Serviço de Assistência Jurídica Universitária**, com frontend em React e backend Node.js + MongoDB.

---

## Estrutura do Projeto

```
sajup/
├── sajup-main/          ← Frontend React
└── sajup-backend/       ← Backend Node.js + Express + MongoDB
```

---

## Pré-requisitos

- **Node.js** v18+
- **MongoDB** (local ou Atlas)
- **npm** ou **yarn**

---

## 1. Configurar o Backend

### Instalar dependências

```bash
cd sajup-backend
npm install
```

### Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Edite o `.env` com suas configurações:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sajup
JWT_SECRET=sua_chave_muito_secreta_aqui
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

> **MongoDB Atlas (nuvem):** substitua `MONGODB_URI` pela string de conexão do Atlas:
> `mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/sajup`

### Popular o banco com dados iniciais

```bash
npm run seed
```

Isso cria:
- As 9 comissões (Arquivo, Capacitação, Certificados…)
- Um usuário administrador padrão:
  - **Email:** `admin@saju.com`
  - **Senha:** `saju@2024`

> ⚠️ **Troque a senha após o primeiro login!**

### Iniciar o servidor

```bash
# Produção
npm start

# Desenvolvimento (com auto-reload)
npm run dev
```

O backend ficará disponível em: `http://localhost:5000`

---

## 2. Configurar o Frontend

### Instalar dependências

```bash
cd sajup-main
npm install
```

### Variável de ambiente

O arquivo `.env` já está configurado para apontar para o backend local:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

> Em produção, altere para a URL do seu servidor.

### Iniciar o frontend

```bash
npm start
```

O frontend ficará disponível em: `http://localhost:3000`

---

## Endpoints da API

### Autenticação
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/auth/login` | Login (retorna JWT) |
| GET | `/api/auth/me` | Dados do usuário logado |
| POST | `/api/auth/recover-password` | Solicitar recuperação de senha |
| POST | `/api/auth/reset-password` | Redefinir senha |

### Membros
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/membros` | Listar membros (filtros: memberType, status, search) |
| GET | `/api/membros/:id` | Buscar por ID ou CPF |
| POST | `/api/membros` | Criar membro |
| PUT | `/api/membros/:id` | Atualizar membro |
| DELETE | `/api/membros/:id` | Desligar membro |

### Assistidos
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/assistidos` | Listar (filtros: search, status) |
| GET | `/api/assistidos/:id` | Buscar por ID |
| POST | `/api/assistidos` | Criar assistido (+processo opcional) |
| PUT | `/api/assistidos/:id` | Atualizar |
| DELETE | `/api/assistidos/:id` | Arquivar |

### Processos
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/processos` | Listar (filtros: search, status, assistidoId) |
| GET | `/api/processos/:id` | Buscar por ID |
| POST | `/api/processos` | Criar processo |
| PUT | `/api/processos/:id` | Atualizar |
| DELETE | `/api/processos/:id` | Remover |
| POST | `/api/processos/:id/documentos` | Upload de documento (multipart) |
| DELETE | `/api/processos/:id/documentos/:docId` | Remover documento |

### Plantões
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/plantoes` | Listar ativos |
| GET | `/api/plantoes/:id` | Buscar por identificador |
| POST | `/api/plantoes` | Criar plantão |
| PUT | `/api/plantoes/:id` | Atualizar |
| DELETE | `/api/plantoes/:id` | Desativar |
| POST | `/api/plantoes/:id/triunviratos` | Adicionar triunvirato |
| PUT | `/api/plantoes/:id/triunviratos/:tid` | Editar triunvirato |
| DELETE | `/api/plantoes/:id/triunviratos/:tid` | Remover triunvirato |

### Presença
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/presenca` | Listar (filtros: date, memberId) |
| POST | `/api/presenca` | Registrar presença |
| DELETE | `/api/presenca/:id` | Remover |

### Comissão
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/comissao` | Listar comissões |
| GET | `/api/comissao/:nome` | Buscar com mensagens |
| POST | `/api/comissao/:nome/mensagens` | Enviar mensagem |
| DELETE | `/api/comissao/:nome/mensagens/:id` | Remover mensagem |

### Relatórios
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/relatorios` | Relatório consolidado (filtros: startDate, endDate) |
| GET | `/api/relatorios/csv` | Exportar processos como CSV |

---

## Autenticação JWT

Todas as rotas (exceto `/api/auth/login`) requerem o token JWT no header:

```
Authorization: Bearer <token>
```

O token é obtido no login e armazenado automaticamente no `sessionStorage` pelo frontend.

---

## Senha padrão de novos membros

Ao criar um novo membro, a senha inicial é definida como o **CPF sem formatação** (somente números). O membro deve trocá-la no primeiro acesso.

---

## Deploy em Produção

### Backend (ex: Railway, Render, VPS)

1. Configure as variáveis de ambiente no painel do serviço
2. Use `MONGODB_URI` com a string do MongoDB Atlas
3. Defina `NODE_ENV=production`
4. O comando de start é `npm start`

### Frontend (ex: Vercel, Netlify)

1. Defina `REACT_APP_API_URL=https://seu-backend.com/api`
2. Build: `npm run build`
3. Publique a pasta `build/`

---

## Modelos de Dados (MongoDB)

### Membro
`name, cpf (único), email (único), memberType (sajuano|monitor), rg, born, gender, skin, orientationSex, phone, institution, type, status (Ativo|Inativo|Desligado), oab, endereço, entryDuty, exitDuty, entrySaju, triunvirate, password (hash)`

### Assistido
`nome, cpf (único), rg, dataNascimento, telefone, email, endereço, status (Ativo|Inativo|Arquivado), dataEntrada`

### Processo
`nome, numero (único), assistidoId (ref Assistido), status (Em andamento|Concluído|Arquivado|Suspenso), documentos[], observacoes, dataEntrada`

### Plantão
`id (único), diaSemana, horario, coordenador, status (Ativo|Inativo), triunviratos[]`

### Presença
`memberId (ref Membro), memberName, date, entryTime, exitTime`

### Comissão
`nome (único, enum 9 comissões), mensagens[]`
