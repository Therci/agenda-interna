# Sistema de Agenda Interna de Eventos

Um sistema completo de gerenciamento de eventos internos com autenticação diferenciada para administradores e funcionários.

## 🚀 Funcionalidades

### Para Administradores
- ✅ Dashboard completo com estatísticas
- ✅ Gerenciamento de usuários (criar, editar, deletar)
- ✅ CRUD completo de eventos
- ✅ CRUD completo de auditórios
- ✅ Sistema de relatórios avançados
- ✅ Calendário interativo
- ✅ Configurações do sistema

### Para Funcionários
- ✅ Visualização de eventos
- ✅ Calendário de eventos
- ✅ Notificações em tempo real
- ✅ Configurações pessoais

### Funcionalidades Gerais
- ✅ Sistema de autenticação seguro
- ✅ Tema claro/escuro
- ✅ Interface responsiva
- ✅ Notificações push
- ✅ Relatórios em tempo real
- ✅ Banco de dados SQLite

## 🛠️ Tecnologias Utilizadas

### Backend
- Node.js
- Express.js
- SQLite3
- JWT (Autenticação)
- bcryptjs (Criptografia de senhas)

### Frontend
- React 18
- React Router
- React Big Calendar
- Recharts (Gráficos)
- Lucide React (Ícones)
- React Toastify (Notificações)

## 📦 Instalação

### Pré-requisitos
- Node.js (versão 16 ou superior)
- npm ou yarn

### Passo a passo

1. **Clone o repositório**
```bash
git clone <url-do-repositorio>
cd agenda-interna-eventos
```

2. **Instale as dependências**
```bash
npm run install-all
```

3. **Inicie o servidor de desenvolvimento**
```bash
npm run dev
```

4. **Acesse a aplicação**
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## 🔐 Credenciais de Acesso

### Administrador
- **Email:** admin@agenda.com
- **Senha:** admin123

### Funcionário (criado automaticamente)
- **Email:** funcionario@agenda.com
- **Senha:** func123

## 📱 Como Usar

### 1. Login
- Acesse a aplicação
- Use as credenciais fornecidas acima
- O sistema redirecionará automaticamente baseado no tipo de usuário

### 2. Dashboard
- Visualize estatísticas gerais
- Acesse ações rápidas
- Veja eventos próximos

### 3. Calendário
- Visualize todos os eventos em formato de calendário
- Filtre por status
- Clique em eventos para mais detalhes

### 4. Gerenciamento de Eventos
- **Admins:** Podem criar, editar e deletar eventos
- **Funcionários:** Podem apenas visualizar eventos

### 5. Gerenciamento de Auditórios
- **Admins:** Podem gerenciar auditórios
- Configure capacidade e localização

### 6. Usuários (Apenas Admins)
- Crie novos usuários
- Defina permissões (admin/funcionário)
- Gerencie contas existentes

### 7. Relatórios (Apenas Admins)
- Visualize estatísticas detalhadas
- Exporte dados em CSV
- Analise uso de auditórios

### 8. Configurações
- Altere tema (claro/escuro)
- Configure notificações
- Atualize perfil

## 🗄️ Estrutura do Banco de Dados

### Tabelas
- **users:** Usuários do sistema
- **events:** Eventos agendados
- **auditoriums:** Auditórios disponíveis
- **notifications:** Notificações do sistema

### Relacionamentos
- Eventos pertencem a auditórios
- Eventos são criados por usuários
- Notificações são enviadas para usuários

## 🔧 Configuração do Ambiente

### Variáveis de Ambiente
Crie um arquivo `.env` na pasta `server/`:

```env
PORT=5000
JWT_SECRET=sua_chave_secreta_aqui
NODE_ENV=development
```

## 📊 API Endpoints

### Autenticação
- `POST /api/auth/login` - Login
- `GET /api/auth/verify` - Verificar token
- `POST /api/auth/logout` - Logout

### Usuários
- `GET /api/users` - Listar usuários (admin)
- `POST /api/users` - Criar usuário (admin)
- `PUT /api/users/:id` - Atualizar usuário (admin)
- `DELETE /api/users/:id` - Deletar usuário (admin)

### Eventos
- `GET /api/events` - Listar eventos
- `POST /api/events` - Criar evento (admin)
- `PUT /api/events/:id` - Atualizar evento (admin)
- `DELETE /api/events/:id` - Deletar evento (admin)

### Auditórios
- `GET /api/auditoriums` - Listar auditórios
- `POST /api/auditoriums` - Criar auditório (admin)
- `PUT /api/auditoriums/:id` - Atualizar auditório (admin)
- `DELETE /api/auditoriums/:id` - Deletar auditório (admin)

### Relatórios
- `GET /api/reports/statistics` - Estatísticas gerais
- `GET /api/reports/events-by-period` - Eventos por período
- `GET /api/reports/auditorium-usage` - Uso de auditórios
- `GET /api/reports/events-by-user` - Eventos por usuário

## 🚀 Deploy

### Produção
1. Configure as variáveis de ambiente
2. Execute `npm run build` para build do frontend
3. Configure o servidor para servir arquivos estáticos
4. Configure SSL/HTTPS
5. Configure backup do banco de dados

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo LICENSE para mais detalhes.

## 🆘 Suporte

Para suporte, entre em contato através dos issues do GitHub ou email.

---

**Desenvolvido com ❤️ para gerenciamento eficiente de eventos internos**
