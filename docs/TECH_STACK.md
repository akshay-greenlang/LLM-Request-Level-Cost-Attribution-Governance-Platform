# Technology Stack & Infrastructure

## Decision Framework
Every technology choice follows these criteria:
1. **Team Velocity:** Can 2-3 engineers ship fast?
2. **Operational Simplicity:** Managed services > self-hosted
3. **Cost Efficiency:** Optimize for <$2K/month infrastructure (MVP)
4. **Future-Proof:** Can scale to 10,000 req/sec without rewrite

---

## Backend Stack

### Core Application: FastAPI (Python 3.11+)

**Why FastAPI:**
- **Performance:** 3-5x faster than Flask, comparable to Go for I/O-bound tasks
- **Async Support:** Built-in async/await for non-blocking LLM calls
- **Type Safety:** Pydantic models prevent runtime errors
- **Auto Documentation:** OpenAPI/Swagger generated automatically
- **Ecosystem:** Rich libraries for ML, data processing, LLM SDKs

**Alternatives Considered:**
- Go: Better performance but slower development, harder ML integration
- Node.js: Good async but weaker typing, less ML ecosystem
- Rust: Overkill for MVP, steep learning curve

**Migration Path:**
- Month 1-4: Pure Python FastAPI
- Month 5+: Rewrite hot paths in Go if needed (unlikely)

### Web Framework Setup
```python
# main.py
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

app = FastAPI(
    title="LLM Cost Gateway",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Middleware
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://dashboard.llmcost.io"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Dependencies
```toml
# pyproject.toml
[tool.poetry.dependencies]
python = "^3.11"
fastapi = "^0.104.0"
uvicorn = {extras = ["standard"], version = "^0.24.0"}
pydantic = "^2.5.0"
pydantic-settings = "^2.1.0"

# LLM SDKs
openai = "^1.3.0"
anthropic = "^0.7.0"

# Database
sqlalchemy = "^2.0.0"
asyncpg = "^0.29.0"  # PostgreSQL async driver
alembic = "^1.12.0"  # Migrations

# Caching
redis = {extras = ["hiredis"], version = "^5.0.0"}

# Monitoring & Logging
prometheus-client = "^0.19.0"
structlog = "^23.2.0"

# Security
cryptography = "^41.0.0"
python-jose = {extras = ["cryptography"], version = "^3.3.0"}
passlib = {extras = ["bcrypt"], version = "^1.7.4"}

# Utilities
httpx = "^0.25.0"  # HTTP client for LLM APIs
tiktoken = "^0.5.0"  # OpenAI token counting
```

---

## Database Layer

### Primary Database: PostgreSQL 15

**Why PostgreSQL:**
- **Reliability:** Industry-proven, ACID compliance
- **Time-Series Extension:** TimescaleDB for efficient time-series data
- **JSON Support:** JSONB for flexible metadata
- **Performance:** Handles millions of rows with proper indexing
- **Cost:** AWS RDS free tier eligible, $120/month for production

**Configuration:**
- Instance: `db.t3.large` (2 vCPU, 8GB RAM) for production
- Storage: 100GB SSD (auto-scaling enabled)
- Backups: Automated daily, 7-day retention
- Multi-AZ: Enabled in production

**Extensions:**
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";  -- Query performance
CREATE EXTENSION IF NOT EXISTS "timescaledb";  -- Time-series optimization
```

### Analytics Database: ClickHouse

**Why ClickHouse:**
- **OLAP Performance:** 100-1000x faster than PostgreSQL for aggregations
- **Compression:** 10x storage reduction (columnar format)
- **Real-Time:** Sub-second queries on billions of rows
- **Cost:** $300/month for 100GB (ClickHouse Cloud)

**Use Cases:**
- Cost aggregations (team/user/model)
- Time-series analytics (cost over time)
- Dashboard queries (real-time metrics)

**Data Flow:**
```
PostgreSQL (transactional writes)
    ↓
Kafka/SQS (event stream)
    ↓
ClickHouse (analytical queries)
```

**Schema:**
```sql
-- ClickHouse table
CREATE TABLE llm_requests (
    id UUID,
    timestamp DateTime,
    customer_id String,
    team_id String,
    model String,
    total_cost Decimal(12, 6),
    total_tokens UInt32,
    cached UInt8
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (customer_id, timestamp);
```

### Cache: Redis Stack 7

**Why Redis:**
- **Performance:** <1ms latency for cache lookups
- **Vector Search:** RediSearch supports semantic caching
- **Persistence:** AOF + RDB for durability
- **Cost:** $80/month ElastiCache (cache.t3.medium)

**Use Cases:**
- Exact-match caching (MVP)
- Semantic caching (Phase 2)
- Session storage
- Rate limiting counters
- API key validation cache

**Configuration:**
```python
# redis_config.py
REDIS_CONFIG = {
    "host": "llmcost-cache.abc123.cache.amazonaws.com",
    "port": 6379,
    "db": 0,
    "decode_responses": True,
    "socket_keepalive": True,
    "socket_connect_timeout": 5,
    "retry_on_timeout": True,
    "max_connections": 50
}
```

---

## Message Queue

### MVP: AWS SQS
- **Why:** Fully managed, zero-ops, $0.40 per 1M requests
- **Use Case:** Async cost logging

### Production: Apache Kafka (AWS MSK)
- **When:** Month 5+ (if needed for real-time streaming)
- **Why:** Better throughput, ordering guarantees
- **Cost:** $300/month (2-broker cluster)

---

## Frontend Stack

### Framework: React 18 + TypeScript

**Why React:**
- **Ecosystem:** Largest component library (MUI, Ant Design)
- **Tooling:** Excellent DevX (Vite, React Query)
- **Hiring:** Easiest to find developers
- **Performance:** Good enough for dashboard use case

**Build Tool: Vite**
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

### Key Libraries
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",

    // State Management
    "@tanstack/react-query": "^5.8.0",  // Server state
    "zustand": "^4.4.0",  // Client state

    // UI Components
    "@mui/material": "^5.14.0",
    "@mui/icons-material": "^5.14.0",

    // Charts
    "recharts": "^2.10.0",

    // Forms
    "react-hook-form": "^7.48.0",
    "zod": "^3.22.0",

    // HTTP Client
    "axios": "^1.6.0"
  }
}
```

### Charting: Recharts
- Composable, React-friendly
- Good performance (<10k data points)
- Alternatives: D3.js (too complex), Chart.js (not React-native)

---

## Infrastructure & DevOps

### Cloud Provider: AWS

**Why AWS:**
- **Market Leader:** Best ecosystem, most services
- **Startup Credits:** $5K-25K credits available
- **Managed Services:** Less ops burden
- **Multi-Region:** Easy global expansion

### Container Orchestration: AWS ECS with Fargate

**Why ECS Fargate:**
- **Serverless Containers:** No EC2 management
- **Cost Efficient:** Pay per vCPU-second
- **Simple:** Easier than Kubernetes for small team
- **Integrated:** Native AWS service mesh

**Configuration:**
```yaml
# task-definition.json
{
  "family": "llm-gateway",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "1024",  # 1 vCPU
  "memory": "2048",  # 2GB
  "containerDefinitions": [
    {
      "name": "gateway",
      "image": "llmcost/gateway:latest",
      "portMappings": [{"containerPort": 8000}],
      "environment": [
        {"name": "DATABASE_URL", "value": "..."},
        {"name": "REDIS_URL", "value": "..."}
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/llm-gateway",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

**Alternatives Considered:**
- Kubernetes (EKS): Overkill for MVP, high ops cost
- EC2 + Docker: Manual scaling, more maintenance
- Lambda: Cold starts unacceptable for proxy use case

### Load Balancer: Application Load Balancer (ALB)

**Features:**
- HTTPS termination (ACM certificates)
- Path-based routing
- Health checks
- WebSocket support (for SSE)

### CI/CD: GitHub Actions

**Why GitHub Actions:**
- **Native:** Integrated with GitHub repo
- **Free:** 2,000 minutes/month for private repos
- **Simple:** YAML configuration
- **Fast:** Good performance

**Pipeline:**
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run tests
        run: |
          poetry install
          poetry run pytest
          poetry run mypy .
          poetry run ruff check .

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - name: Build Docker image
        run: docker build -t llmcost/gateway:${{ github.sha }} .
      - name: Push to ECR
        run: |
          aws ecr get-login-password | docker login ...
          docker push llmcost/gateway:${{ github.sha }}

  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Update ECS service
        run: |
          aws ecs update-service \
            --cluster llmcost-prod \
            --service gateway \
            --force-new-deployment
```

---

## Monitoring & Observability

### Metrics: Prometheus + Grafana

**Why Prometheus:**
- **Industry Standard:** Rich ecosystem
- **Pull Model:** Simple, no agent deployment
- **PromQL:** Powerful query language

**Key Metrics:**
```python
# metrics.py
from prometheus_client import Counter, Histogram, Gauge

# Request counters
llm_requests_total = Counter(
    "llm_requests_total",
    "Total LLM requests",
    ["provider", "model", "customer_id"]
)

# Latency histogram
llm_request_duration = Histogram(
    "llm_request_duration_seconds",
    "LLM request latency",
    ["provider", "model"]
)

# Cost gauge
llm_cost_total = Counter(
    "llm_cost_total_usd",
    "Total LLM cost in USD",
    ["customer_id", "team_id", "model"]
)

# Cache metrics
cache_hit_rate = Gauge(
    "cache_hit_rate",
    "Cache hit rate (0-1)",
    ["customer_id"]
)
```

**Grafana Dashboards:**
- System health (CPU, memory, requests/sec)
- LLM metrics (cost, latency by model)
- Business metrics (revenue, customers)

### Logging: Structured Logging (Structlog)

**Format:**
```json
{
  "timestamp": "2025-11-13T10:30:45.123Z",
  "level": "info",
  "event": "llm_request_completed",
  "customer_id": "cust_abc123",
  "model": "gpt-4",
  "prompt_tokens": 150,
  "completion_tokens": 80,
  "cost_usd": 0.0234,
  "latency_ms": 1234,
  "cached": false,
  "request_id": "req_xyz789"
}
```

**Storage:** CloudWatch Logs (7-day retention, then archive to S3)

### Error Tracking: Sentry

**Why Sentry:**
- Best-in-class error tracking
- Source map support
- Performance monitoring
- Free tier: 5K events/month

**Integration:**
```python
import sentry_sdk

sentry_sdk.init(
    dsn="https://...",
    environment="production",
    traces_sample_rate=0.1,  # 10% transaction sampling
)
```

### Uptime Monitoring: UptimeRobot (Free)

- HTTP checks every 5 minutes
- Email + Slack alerts on downtime

---

## Security

### Secrets Management: AWS Secrets Manager

**Stored Secrets:**
- Database credentials
- LLM API keys (OpenAI, Anthropic)
- JWT signing keys
- Third-party API keys (SendGrid, Stripe)

**Rotation:** Automatic 90-day rotation for database passwords

### TLS/SSL: AWS Certificate Manager (ACM)

- Free certificates
- Auto-renewal
- Wildcard support: `*.llmcost.io`

### API Security

**Rate Limiting:**
```python
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@app.post("/v1/openai/chat/completions")
@limiter.limit("1000/minute")  # Per IP
async def proxy_openai(request: Request):
    ...
```

**API Key Validation:**
- Keys stored hashed (SHA-256)
- Cached in Redis (5-minute TTL)
- Automatic revocation on suspicious activity

---

## Development Tools

### Code Quality

**Linting & Formatting:**
```toml
# pyproject.toml
[tool.ruff]
line-length = 100
target-version = "py311"

[tool.mypy]
python_version = "3.11"
strict = true
ignore_missing_imports = false
```

**Pre-commit Hooks:**
```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/astral-sh/ruff-pre-commit
    rev: v0.1.5
    hooks:
      - id: ruff
      - id: ruff-format

  - repo: https://github.com/pre-commit/mirrors-mypy
    rev: v1.7.0
    hooks:
      - id: mypy
```

### Testing

**Framework:** pytest
```python
# tests/test_gateway.py
import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_openai_proxy():
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.post(
            "/v1/openai/chat/completions",
            json={"model": "gpt-3.5-turbo", "messages": [...]},
            headers={"Authorization": "Bearer test_key"}
        )
    assert response.status_code == 200
    assert "choices" in response.json()
```

**Coverage Target:** >80% for critical paths

### Local Development

**Docker Compose:**
```yaml
# docker-compose.yml
version: '3.8'

services:
  gateway:
    build: .
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/llmcost
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      - db
      - redis

  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: llmcost
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

**Run locally:**
```bash
docker-compose up
# Gateway available at http://localhost:8000
```

---

## Cost Breakdown (Monthly)

### MVP Infrastructure (~$1,500/month)

| Service | Spec | Cost |
|---------|------|------|
| ECS Fargate | 2 tasks (1 vCPU, 2GB each) | $150 |
| RDS PostgreSQL | db.t3.large | $120 |
| ElastiCache Redis | cache.t3.medium | $80 |
| Application Load Balancer | - | $25 |
| CloudWatch Logs | 10GB/month | $10 |
| S3 | 100GB | $3 |
| Data Transfer | 500GB | $40 |
| Secrets Manager | 10 secrets | $4 |
| ACM Certificates | - | $0 (free) |
| **Subtotal** | | **$432** |
| ClickHouse Cloud | 100GB | $300 |
| SQS | 10M messages | $4 |
| Sentry | Free tier | $0 |
| SendGrid | Free tier | $0 |
| **Total** | | **$736** |
| **With Buffer (2x)** | | **$1,500** |

### Production Scale (~$5,000/month @ 100M requests/month)

| Service | Spec | Cost |
|---------|------|------|
| ECS Fargate | 10 tasks (2 vCPU, 4GB) | $1,200 |
| RDS PostgreSQL | db.r5.xlarge (Multi-AZ) | $600 |
| ElastiCache Redis | cache.r5.large | $250 |
| ClickHouse | 500GB | $1,200 |
| Kafka (MSK) | 2-broker cluster | $300 |
| ALB + Data Transfer | - | $500 |
| CloudWatch + S3 | - | $200 |
| Monitoring (Grafana Cloud) | - | $100 |
| Sentry | 50K events | $26 |
| SendGrid | 100K emails | $20 |
| **Total** | | **$4,396** |
| **With Buffer** | | **~$5,000** |

---

## Scaling Roadmap

### Current Capacity (MVP)
- **Throughput:** 500-1,000 req/sec
- **Data:** 10M requests/month = 120M requests/year
- **Cost per 1M requests:** ~$12.50 infrastructure

### Year 1 Target
- **Throughput:** 5,000 req/sec
- **Data:** 100M requests/month
- **Infrastructure:** $5K/month

### Scaling Triggers
1. **CPU >70% sustained:** Add ECS tasks (auto-scaling)
2. **Database >80% connections:** Upgrade instance or add read replicas
3. **Redis memory >80%:** Upgrade instance size
4. **Latency P99 >200ms:** Investigate bottlenecks, optimize queries

---

## Technology Evaluation Criteria

When adding new tech, ask:
1. **Does it solve a proven problem?** (No premature optimization)
2. **Can team operate it?** (Consider learning curve)
3. **Is it cost-effective?** (Managed > self-hosted usually)
4. **Does it lock us in?** (Prefer open standards)
5. **Is the community active?** (Check GitHub stars, recent commits)

---

**Next Steps:**
1. Setup local development environment (Docker Compose)
2. Initialize FastAPI project structure
3. Configure database with migrations
4. Implement first endpoint (health check)

**Document Version:** 1.0
**Last Updated:** 2025-11-13
