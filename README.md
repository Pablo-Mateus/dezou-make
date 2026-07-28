<div align="center">
  <img src="frontend/public/Dezou%20SVG.svg" alt="Dezou Make" width="220" />

  # Dezou Make

  E-commerce de maquiagem com catálogo, carrinho, checkout integrado ao Mercado Pago e painel administrativo.
</div>

## Sobre o projeto

A Dezou Make é uma aplicação full stack para venda de maquiagens. A experiência pública reúne vitrine de produtos, promoções, busca, carrinho e checkout; a área administrativa permite gerenciar o catálogo, acompanhar pedidos e configurar informações da loja.

O projeto utiliza uma API Spring Boot com autenticação JWT e um frontend React responsivo. PostgreSQL armazena os dados da operação e Redis oferece suporte à infraestrutura da aplicação.

## Funcionalidades

### Loja

- Catálogo com produtos em destaque e promoções
- Busca, filtros e detalhes de produto
- Produtos com categorias, variações, imagens e estoque
- Carrinho persistido no navegador
- Checkout com dados do cliente e endereço
- Pagamentos via Pix e cartão pelo Mercado Pago
- Acompanhamento do resultado do pagamento
- Páginas de promoções e políticas da loja

### Administração

- Login protegido por JWT
- Cadastro, edição e exclusão de produtos
- Gerenciamento de variações e estoque
- Consulta de pedidos e respectivos status
- Configurações públicas da loja
- Alteração de senha administrativa

### Backend e segurança

- API REST com validação de dados
- Senhas armazenadas com hash
- Tokens de acesso e renovação
- Limitação de requisições
- Webhook do Mercado Pago
- Configuração de CORS por ambiente
- Credenciais fornecidas exclusivamente por variáveis de ambiente

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router |
| Estado e dados | Zustand, TanStack Query, Axios |
| Backend | Java 21, Spring Boot 3, Spring Security, Spring Data JPA |
| Dados | PostgreSQL 15, Redis 7 |
| Pagamentos | Mercado Pago SDK |
| Infraestrutura | Docker, Docker Compose, Nginx |

## Arquitetura

```text
frontend/                    Aplicação React e interface da loja
├── public/                  Imagens e identidade visual
└── src/
    ├── app/                 Provedores globais
    ├── components/          Componentes compartilhados
    ├── features/            Catálogo, carrinho, checkout e administração
    ├── pages/               Páginas e rotas
    ├── services/            Cliente HTTP
    └── utils/               Funções utilitárias

backend/                     API Spring Boot
└── src/main/
    ├── java/.../config/     Segurança e configuração da aplicação
    ├── java/.../core/       Domínio e regras de negócio
    ├── java/.../infrastructure/ Persistência, pagamentos, e-mail e API
    └── resources/           Configuração e inicialização do banco
```

## Como executar com Docker

### Pré-requisitos

- Docker Desktop com Docker Compose
- Credenciais de teste do Mercado Pago para validar pagamentos

### 1. Configure o ambiente

Copie o arquivo de exemplo e substitua todos os valores iniciados por `replace_with_`:

```bash
cp .env.example .env
```

No PowerShell:

```powershell
Copy-Item .env.example .env
```

Use uma senha forte para o banco e gere um segredo JWT aleatório com pelo menos 32 caracteres. Para criar o primeiro usuário do painel, informe `ADMIN_EMAIL` e `ADMIN_PASSWORD`. Se essas variáveis ficarem vazias, nenhum administrador será criado automaticamente.

### 2. Inicie os serviços

```bash
docker compose up --build
```

Após a inicialização:

- Loja: <http://localhost:3000>
- API: <http://localhost:8080>
- Painel administrativo: <http://localhost:3000/admin/login>

Para encerrar os serviços:

```bash
docker compose down
```

Use `docker compose down -v` somente quando também quiser apagar os dados locais do PostgreSQL e do Redis.

## Execução para desenvolvimento

### Backend

Requisitos: Java 21, Maven, PostgreSQL e Redis.

```bash
cd backend
mvn spring-boot:run
```

O backend usa as mesmas variáveis documentadas em `.env.example`.

### Frontend

Requisitos: Node.js compatível com Vite 8 e npm.

```bash
cd frontend
npm install
npm run dev
```

O servidor de desenvolvimento estará disponível em <http://localhost:5173>.

## Variáveis de ambiente

| Variável | Finalidade |
| --- | --- |
| `POSTGRES_USER` | Usuário do PostgreSQL |
| `POSTGRES_PASSWORD` | Senha do PostgreSQL |
| `POSTGRES_DB` | Nome do banco de dados |
| `SPRING_DATASOURCE_URL` | URL JDBC usada pela API |
| `SPRING_DATASOURCE_USERNAME` | Usuário do banco usado pela API |
| `SPRING_DATASOURCE_PASSWORD` | Senha do banco usada pela API |
| `SPRING_DATA_REDIS_HOST` | Host do Redis |
| `SPRING_DATA_REDIS_PORT` | Porta do Redis |
| `ADMIN_EMAIL` | E-mail do primeiro administrador |
| `ADMIN_PASSWORD` | Senha inicial do primeiro administrador |
| `JWT_SECRET` | Segredo usado para assinar tokens JWT |
| `MERCADOPAGO_ACCESS_TOKEN` | Token privado do Mercado Pago |
| `MERCADOPAGO_WEBHOOK_SECRET` | Segredo de validação do webhook |
| `VITE_MERCADOPAGO_PUBLIC_KEY` | Chave pública usada no frontend |
| `MAIL_USERNAME` | Usuário do servidor SMTP |
| `MAIL_PASSWORD` | Senha do servidor SMTP |
| `APP_FRONTEND_URL` | URL pública do frontend |
| `APP_BACKEND_URL` | URL pública do backend |
| `CORS_ALLOWED_ORIGINS` | Origens autorizadas pela API |
| `VITE_API_URL` | Endereço da API consumida pelo frontend |
| `SERVER_CONTEXT_PATH` | Caminho-base opcional da API |

> Nunca versione o arquivo `.env`. O repositório mantém somente `.env.example`, sem credenciais reais.

## Comandos úteis

No diretório `frontend`:

```bash
npm run lint
npm run build
```

No diretório `backend`:

```bash
mvn test
mvn package
```

## Pagamentos e webhook

Use credenciais de sandbox durante o desenvolvimento. Em produção, configure a URL pública do webhook para apontar para:

```text
POST /webhook/mercadopago
```

Nunca exponha `MERCADOPAGO_ACCESS_TOKEN` ou `MERCADOPAGO_WEBHOOK_SECRET` no frontend. Somente `VITE_MERCADOPAGO_PUBLIC_KEY` pode ser enviada ao navegador.

## Boas práticas de segurança

- Mantenha segredos apenas no gerenciador de variáveis do ambiente de hospedagem.
- Troque imediatamente qualquer credencial que tenha sido exposta.
- Restrinja `CORS_ALLOWED_ORIGINS` aos domínios reais em produção.
- Use HTTPS para a loja, a API e o webhook.
- Altere a senha inicial do administrador após o primeiro acesso.
- Revise dependências e execute os testes antes de cada publicação.

## Contribuição

1. Crie uma branch a partir da branch principal.
2. Faça alterações pequenas e objetivas.
3. Execute os testes e as verificações de qualidade.
4. Abra um pull request descrevendo o impacto da mudança.