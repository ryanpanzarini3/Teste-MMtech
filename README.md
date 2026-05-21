# TeamConnect 👥

Sistema de gerenciamento de contatos da equipe — conectando pessoas incríveis!

## ✨ Funcionalidades

- 📋 **CRUD completo** — Cadastrar, visualizar, editar e excluir membros
- 🔍 **Busca em tempo real** — Filtre por nome, email ou telefone (debounced)
- ✅ **Validações** — Frontend e backend com mensagens de erro amigáveis
- 📱 **Responsivo** — Funciona em qualquer tamanho de tela
- 🎨 **Interface moderna** — Avatares coloridos, animações suaves e design elegante
- 🇧🇷 **Máscara de telefone** — Formato brasileiro automático ((XX) XXXX-XXXX / (XX) XXXXX-XXXX)

## 🛠️ Tecnologias

| Camada        | Tecnologias                    |
|---------------|-------------------------------|
| Frontend      | React 18, Vite, CSS puro       |
| Backend       | Node.js, Express               |
| Banco de dados| NeDB (arquivo local `.db`)     |
| HTTP Client   | Axios                          |

## 🚀 Como rodar

### Pré-requisitos
- Node.js 18+

### 1. Backend

```bash
cd backend
npm install
npm run dev       # desenvolvimento com hot-reload (nodemon)
# ou
npm start         # produção
```

Servidor sobe em **http://localhost:3001**

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App abre em **http://localhost:5173** (faz proxy automático para o backend)

## 📡 API Endpoints

| Método   | Rota                   | Descrição                       |
|----------|------------------------|---------------------------------|
| `GET`    | `/api/contacts`        | Listar todos (`?search=` opcional) |
| `GET`    | `/api/contacts/:id`    | Buscar contato por ID           |
| `POST`   | `/api/contacts`        | Criar novo contato              |
| `PUT`    | `/api/contacts/:id`    | Atualizar contato               |
| `DELETE` | `/api/contacts/:id`    | Remover contato                 |

## 📁 Estrutura do projeto

```
MMtech/
├── backend/
│   ├── data/           # Banco NeDB (gerado automaticamente)
│   ├── server.js       # API Express + validações
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ContactCard.jsx    # Card de membro com avatar colorido
│   │   │   ├── ContactModal.jsx   # Modal de criação/edição
│   │   │   ├── ConfirmDialog.jsx  # Confirmação de exclusão
│   │   │   └── Toast.jsx          # Notificações
│   │   ├── services/
│   │   │   └── api.js             # Cliente Axios
│   │   ├── App.jsx                # Componente raiz (estado global)
│   │   └── App.css                # Todos os estilos
│   ├── index.html
│   └── package.json
└── README.md
```
