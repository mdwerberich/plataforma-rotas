# Plataforma Digital ROTAS

**Sistema de Gestão das Rotas de Integração Nacional**

A Plataforma Digital ROTAS é um sistema integrado de gestão que apoia a implementação das Rotas de Integração Nacional, conectando atores institucionais, projetos, produtos e territórios em uma interface unificada. A plataforma permite o acompanhamento de governança, a gestão de projetos territoriais, o mapeamento de atores e produtos, e a comunicação entre os envolvidos.

---

## Pré-requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (>= 4.x)
- [Git](https://git-scm.com/)
- Porta 80, 3000, 8000 e 5432 disponíveis na máquina

---

## Início Rápido

```bash
git clone https://github.com/seu-org/plataforma-rotas.git
cd plataforma

# Copiar variáveis de ambiente (ajuste conforme necessário)
cp .env.example .env

# Subir todos os serviços
docker-compose up -d

# Aguardar inicialização e popular dados iniciais
docker-compose exec backend python -m app.seed.seed_data
```

Acesso:
- **Frontend:** http://localhost:3000
- **API Docs (Swagger):** http://localhost:8000/docs
- **API Docs (ReDoc):** http://localhost:8000/redoc
- **Login padrão:** `admin@rotas.gov.br` / `Admin@123`

---

## Diagrama de Arquitetura

```
                        ┌─────────────────────────────────┐
                        │         Usuário / Browser        │
                        └──────────────┬──────────────────┘
                                       │ :80
                        ┌──────────────▼──────────────────┐
                        │           NGINX (Proxy)          │
                        │         nginx:alpine             │
                        └───────┬──────────────┬──────────┘
                                │ /api          │ /
                  :8000         │               │ :3000
         ┌────────▼────────┐   │   ┌───────────▼──────────┐
         │   Backend API    │   │   │  Frontend (Next.js)   │
         │  FastAPI + SQLAlchemy  │  │   React + Tailwind   │
         │  Python 3.12    │   │   │   Node 20 / Alpine   │
         └────────┬────────┘   │   └──────────────────────┘
                  │            │
                  │ :5432      │
         ┌────────▼────────┐   │
         │  PostgreSQL 16  │   │
         │  + PostGIS 3.4  │   │
         │  (postgis img)  │   │
         └─────────────────┘   │
                               │
         ┌─────────────────────┘
         │  Volumes Docker:
         │  - postgres_data  (dados persistentes do banco)
         │  - uploads_data   (arquivos enviados pelos usuários)
         └──────────────────────────────────────────────────
```

---

## Módulos da Plataforma

| Módulo | Descrição |
|---|---|
| **Governança** | Acompanhamento de reuniões, deliberações, instâncias e comitês das Rotas. Registro de atas, pauta e encaminhamentos. |
| **Projetos** | Cadastro e monitoramento de projetos territoriais vinculados às Rotas. Fases, responsáveis, metas e indicadores. |
| **Atores** | Mapeamento de atores institucionais, parceiros, beneficiários e articuladores. Perfis e vínculos com Rotas e projetos. |
| **Produtos** | Catálogo de produtos e serviços das Rotas. Registro de cadeias produtivas, origem geográfica e mercados. |
| **Comunicação** | Publicações, documentos, notícias e materiais de comunicação das Rotas. Compartilhamento e acesso público. |

---

## Stack Tecnológica

| Camada | Tecnologia | Versão |
|---|---|---|
| Frontend | Next.js + React | 14 / 18 |
| UI/Estilos | Tailwind CSS | 3.x |
| Backend | FastAPI | 0.111+ |
| ORM | SQLAlchemy (async) | 2.x |
| Migrations | Alembic | 1.13+ |
| Banco de dados | PostgreSQL + PostGIS | 16 / 3.4 |
| Autenticação | JWT (python-jose) | HS256 |
| Containerização | Docker + Docker Compose | 3.9 |
| Proxy reverso | NGINX | Alpine |
| Runtime Python | Python | 3.12 |
| Runtime Node | Node.js | 20 LTS |

---

## Variáveis de Ambiente

| Variável | Descrição | Padrão |
|---|---|---|
| `DATABASE_URL` | URL de conexão async com o PostgreSQL | `postgresql+asyncpg://rotas:rotas123@db:5432/rotas_db` |
| `SECRET_KEY` | Chave secreta para assinatura de JWT | *(obrigatório alterar em produção)* |
| `ALGORITHM` | Algoritmo de assinatura do JWT | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Expiração do token de acesso (minutos) | `1440` (24h) |
| `UPLOAD_DIR` | Diretório interno para uploads de arquivos | `/app/uploads` |
| `NEXT_PUBLIC_API_URL` | URL da API acessível pelo browser | `http://localhost:8000/api/v1` |

---

## Endpoints Principais da API

| Método | Endpoint | Descrição |
|---|---|---|
| `POST` | `/api/v1/auth/login` | Autenticação e geração de token JWT |
| `GET` | `/api/v1/users/me` | Dados do usuário autenticado |
| `GET/POST` | `/api/v1/rotas` | Listagem e criação de Rotas |
| `GET/POST` | `/api/v1/projetos` | Listagem e criação de projetos |
| `GET/POST` | `/api/v1/atores` | Listagem e criação de atores |
| `GET/POST` | `/api/v1/produtos` | Listagem e criação de produtos |
| `GET/POST` | `/api/v1/reunioes` | Listagem e criação de reuniões |
| `GET/POST` | `/api/v1/publicacoes` | Listagem e criação de publicações |
| `POST` | `/api/v1/uploads` | Upload de arquivos e documentos |
| `GET` | `/api/v1/dashboard` | Dados agregados para o painel |

Documentação interativa completa disponível em: http://localhost:8000/docs

---

## Comandos Úteis

```bash
# Ver logs de todos os serviços
make logs

# Recompilar imagens sem cache
make build

# Acessar shell do backend
make shell-backend

# Acessar o banco de dados via psql
make shell-db

# Parar e remover tudo (incluindo volumes)
make clean
```

---

## Rodando Migrações Manualmente

```bash
# Gerar nova migration
docker-compose exec backend alembic revision --autogenerate -m "descricao"

# Aplicar migrations
docker-compose exec backend alembic upgrade head

# Reverter última migration
docker-compose exec backend alembic downgrade -1
```

---

## Contribuição

1. Crie um branch a partir de `develop`: `git checkout -b feature/minha-feature`
2. Faça suas alterações e adicione testes quando aplicável
3. Abra um Pull Request descrevendo as mudanças

---

## Licença

Projeto desenvolvido no âmbito do Programa ROTAS — Ministério do Desenvolvimento Agrário e Agricultura Familiar (MDA). Uso restrito às finalidades do programa.
