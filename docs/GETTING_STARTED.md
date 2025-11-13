# Getting Started Guide

Welcome to the LLM Cost Attribution Platform! This guide will help you get your development environment set up and start contributing.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.11+** - [Download Python](https://www.python.org/downloads/)
- **Docker & Docker Compose** - [Install Docker](https://docs.docker.com/get-docker/)
- **Poetry** - Python dependency manager
  ```bash
  curl -sSL https://install.python-poetry.org | python3 -
  ```
- **Git** - Version control
- **OpenAI API Key** (for testing) - [Get API Key](https://platform.openai.com/api-keys)

## Quick Start (5 minutes)

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/llm-cost-platform.git
cd llm-cost-platform
```

### 2. Set Up Environment Variables

```bash
cd backend
cp .env.example .env
```

Edit `.env` and add your API keys:
```bash
OPENAI_API_KEY=sk-your-key-here
ANTHROPIC_API_KEY=your-key-here  # Optional for now
```

### 3. Start Services with Docker Compose

```bash
cd ..  # Back to root directory
docker-compose up -d
```

This starts:
- Backend API (port 8000)
- PostgreSQL (port 5432)
- Redis (port 6379)
- Prometheus (port 9090)
- Grafana (port 3001)

### 4. Verify Everything Works

**Check health endpoint:**
```bash
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "version": "0.1.0",
  "environment": "development"
}
```

**View API documentation:**
Open http://localhost:8000/docs in your browser

**View Grafana dashboards:**
Open http://localhost:3001 (username: admin, password: admin)

### 5. Test the Gateway

```bash
curl -X POST http://localhost:8000/v1/openai/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer llmc_test_abc123" \
  -d '{
    "model": "gpt-3.5-turbo",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

You should get a response from OpenAI proxied through the gateway!

## Development Setup (Local, without Docker)

If you prefer to run services locally without Docker:

### 1. Install PostgreSQL and Redis

**macOS (Homebrew):**
```bash
brew install postgresql@15 redis
brew services start postgresql@15
brew services start redis
```

**Ubuntu/Debian:**
```bash
sudo apt-get install postgresql-15 redis-server
sudo systemctl start postgresql redis
```

### 2. Create Database

```bash
createdb llmcost
psql llmcost -c "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";"
```

### 3. Install Python Dependencies

```bash
cd backend
poetry install
```

### 4. Run Database Migrations

```bash
# TODO: Once Alembic is configured
poetry run alembic upgrade head
```

### 5. Start Development Server

```bash
poetry run uvicorn app.main:app --reload --port 8000
```

Visit http://localhost:8000/docs to see the API documentation.

## Project Structure

```
llm-cost-platform/
├── backend/                 # Backend API (FastAPI)
│   ├── app/
│   │   ├── api/            # API routes
│   │   │   ├── gateway.py  # LLM proxy endpoints
│   │   │   ├── analytics.py # Cost analytics
│   │   │   └── admin.py    # Admin endpoints
│   │   ├── core/           # Core configuration
│   │   │   ├── config.py   # Settings
│   │   │   ├── logging.py  # Structured logging
│   │   │   └── auth.py     # Authentication
│   │   ├── models/         # Database models (SQLAlchemy)
│   │   ├── services/       # Business logic
│   │   │   ├── openai_proxy.py
│   │   │   ├── cache_service.py
│   │   │   └── cost_calculator.py
│   │   └── main.py         # Application entry point
│   ├── tests/              # Test suite
│   ├── alembic/            # Database migrations
│   ├── Dockerfile
│   └── pyproject.toml      # Python dependencies
│
├── frontend/               # Frontend dashboard (React) - Coming soon
│
├── infrastructure/         # Infrastructure as code
│   ├── terraform/          # AWS infrastructure
│   └── kubernetes/         # K8s manifests (if needed)
│
├── docs/                   # Documentation
│   ├── ARCHITECTURE.md
│   ├── MVP_SCOPE.md
│   ├── IMPLEMENTATION_ROADMAP.md
│   └── GETTING_STARTED.md (this file)
│
├── docker-compose.yml      # Local development setup
└── README.md
```

## Common Tasks

### Running Tests

```bash
cd backend
poetry run pytest
```

**With coverage:**
```bash
poetry run pytest --cov=app --cov-report=html
open htmlcov/index.html
```

### Linting and Type Checking

```bash
# Lint with Ruff
poetry run ruff check .

# Auto-fix issues
poetry run ruff check --fix .

# Type checking with MyPy
poetry run mypy app
```

### Database Migrations

**Create a new migration:**
```bash
poetry run alembic revision --autogenerate -m "Add new table"
```

**Apply migrations:**
```bash
poetry run alembic upgrade head
```

**Rollback migration:**
```bash
poetry run alembic downgrade -1
```

### Viewing Logs

**Docker Compose:**
```bash
docker-compose logs -f gateway
```

**Local development:**
Logs are printed to stdout with structured JSON format (or pretty console in debug mode).

### Accessing Database

**Docker:**
```bash
docker-compose exec db psql -U postgres -d llmcost
```

**Local:**
```bash
psql llmcost
```

**Useful queries:**
```sql
-- View recent requests
SELECT * FROM llm_requests ORDER BY timestamp DESC LIMIT 10;

-- Total cost by customer
SELECT customer_id, SUM(total_cost) as total
FROM llm_requests
GROUP BY customer_id
ORDER BY total DESC;
```

### Accessing Redis

```bash
docker-compose exec redis redis-cli

# View all cache keys
KEYS llm_cache:*

# Get cache stats
INFO stats
```

## Development Workflow

### 1. Pick a Task

Check the [Implementation Roadmap](IMPLEMENTATION_ROADMAP.md) or GitHub Issues.

### 2. Create a Branch

```bash
git checkout -b feature/your-feature-name
```

### 3. Make Changes

Edit code, add tests, update documentation.

### 4. Run Tests

```bash
poetry run pytest
poetry run ruff check .
poetry run mypy app
```

### 5. Commit and Push

```bash
git add .
git commit -m "feat: add your feature description"
git push origin feature/your-feature-name
```

### 6. Create Pull Request

Open a PR on GitHub. CI pipeline will automatically run tests.

## Debugging

### Enable Debug Mode

In `.env`:
```bash
DEBUG=true
```

Restart the server. You'll get:
- Pretty console logs (instead of JSON)
- Detailed error traces
- Hot reloading

### Using Debugger

**VS Code:**

Create `.vscode/launch.json`:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "FastAPI",
      "type": "python",
      "request": "launch",
      "module": "uvicorn",
      "args": ["app.main:app", "--reload"],
      "cwd": "${workspaceFolder}/backend",
      "env": {"PYTHONPATH": "${workspaceFolder}/backend"}
    }
  ]
}
```

Set breakpoints and press F5.

### Common Issues

**Issue: "Port 8000 already in use"**
```bash
# Find and kill process
lsof -ti:8000 | xargs kill -9
```

**Issue: "Cannot connect to database"**
```bash
# Check if PostgreSQL is running
docker-compose ps
# Or for local:
pg_isready
```

**Issue: "Redis connection refused"**
```bash
# Check if Redis is running
docker-compose ps
# Or for local:
redis-cli ping  # Should return PONG
```

**Issue: "Module not found"**
```bash
# Reinstall dependencies
cd backend
poetry install
```

## Environment Variables Reference

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `ENVIRONMENT` | Environment name | `development` | No |
| `DEBUG` | Enable debug mode | `true` | No |
| `DATABASE_URL` | PostgreSQL connection string | See .env.example | Yes |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379/0` | Yes |
| `OPENAI_API_KEY` | OpenAI API key | - | Yes |
| `ANTHROPIC_API_KEY` | Anthropic API key | - | No (Week 9+) |
| `CACHE_ENABLED` | Enable response caching | `true` | No |
| `CACHE_TTL_SECONDS` | Cache TTL | `86400` (24h) | No |

## Next Steps

1. **Week 1 Goal:** Get familiar with the codebase, run tests, make a small contribution
2. **Read Documentation:**
   - [Architecture](ARCHITECTURE.md) - System design
   - [MVP Scope](MVP_SCOPE.md) - Feature priorities
   - [Roadmap](IMPLEMENTATION_ROADMAP.md) - Week-by-week plan
3. **Join Communication Channels:**
   - Slack: #llm-cost-platform
   - Weekly standups: Mondays 10am
4. **Pick Your First Task:**
   - Check GitHub Issues labeled `good-first-issue`
   - Or tackle a Week 1 task from the roadmap

## Getting Help

- **Technical Questions:** Post in Slack #llm-cost-platform
- **Bug Reports:** Create a GitHub issue
- **Feature Requests:** Discuss in team meetings or GitHub Discussions

---

**Welcome to the team! Let's build something amazing! 🚀**
