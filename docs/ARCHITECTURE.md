# LLM Cost Attribution Platform - Technical Architecture

## Executive Summary
This document outlines the technical architecture for an enterprise-grade LLM cost attribution and governance platform designed to achieve production deployment within 6-9 months with a 2-3 engineer team.

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Applications                       │
│          (Web Apps, APIs, Mobile, AI Agents, etc.)              │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    LLM Cost Gateway (Proxy)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────────┐   │
│  │  Request     │→│  Intelligent  │→│  Response          │   │
│  │  Interceptor │  │  Router       │  │  Processor         │   │
│  └──────────────┘  └──────────────┘  └────────────────────┘   │
│         ↓                  ↓                     ↓              │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         Semantic Cache Layer (Redis/Momento)             │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              LLM Provider Pool (Load Balanced)                  │
│   OpenAI │ Anthropic │ AWS Bedrock │ Azure OpenAI │ Cohere    │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    Analytics & Attribution Pipeline             │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────────┐   │
│  │   Stream    │→│  Real-time   │→│  Cost Attribution   │   │
│  │  Processor  │  │  Aggregator  │  │  Engine             │   │
│  │  (Kafka)    │  │  (ClickHouse)│  │  (PostgreSQL)       │   │
│  └─────────────┘  └──────────────┘  └─────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                   Governance & Control Plane                    │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────────┐   │
│  │   Budget     │  │   Policy     │  │   Alert            │   │
│  │   Manager    │  │   Engine     │  │   System           │   │
│  └──────────────┘  └──────────────┘  └────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                     Dashboard & API Layer                       │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────────┐   │
│  │   Web UI     │  │   REST API   │  │   GraphQL API      │   │
│  │  (React)     │  │   (FastAPI)  │  │   (Optional)       │   │
│  └──────────────┘  └──────────────┘  └────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. LLM Cost Gateway (Proxy Layer)
**Purpose:** Intercept all LLM API calls for cost tracking, routing, and caching

**Key Features:**
- Protocol support: OpenAI API, Anthropic API, AWS Bedrock, Azure OpenAI
- Request/Response interception with zero-copy forwarding
- Real-time token counting (both prompt and completion)
- Multi-tenant isolation with API key management
- Rate limiting and quota enforcement

**Technology Stack:**
- **Primary:** FastAPI (Python) or Go with Gin framework
- **Alternative:** Envoy Proxy with custom filters (for extreme scale)
- **Protocol:** HTTP/2, Server-Sent Events (SSE) for streaming

**Why FastAPI/Go:**
- FastAPI: Async support, easy integration with ML libraries, 3-5x faster than Flask
- Go: Superior performance (~10x FastAPI), excellent concurrency, lower memory footprint
- **Recommendation for MVP:** Start with FastAPI for velocity, migrate hot paths to Go if needed

### 2. Semantic Cache Layer
**Purpose:** Reduce costs by 30-50% through intelligent response caching

**Key Features:**
- Embedding-based similarity search (not exact match)
- Configurable similarity thresholds (0.95+ cosine similarity)
- TTL-based cache invalidation
- Cache hit/miss analytics
- Multi-model cache partitioning

**Technology Stack:**
- **Option 1:** Redis with RediSearch + vector similarity
- **Option 2:** Momento Cache (managed, zero-ops)
- **Option 3:** Milvus/Weaviate (dedicated vector DB)

**Recommendation:** Start with Redis Stack (includes vector search), migrate to Momento for managed scaling

**Cache Strategy:**
```python
# Pseudocode
def get_cached_response(query, threshold=0.95):
    query_embedding = embed(query)
    similar_queries = vector_search(query_embedding, top_k=5)

    if similar_queries[0].score > threshold:
        return similar_queries[0].response, "CACHE_HIT"

    response = call_llm(query)
    cache_response(query_embedding, response)
    return response, "CACHE_MISS"
```

### 3. Intelligent Router
**Purpose:** Route requests to optimal LLM provider based on cost, latency, and quality

**Key Features:**
- Query complexity analysis (simple vs. complex reasoning)
- Dynamic model selection (GPT-3.5 vs GPT-4 vs Claude vs Llama)
- Fallback mechanisms (provider outages)
- A/B testing capabilities
- Cost-performance optimization

**Routing Decision Tree:**
```
1. Complexity Analysis:
   - Token count < 500 + simple pattern → GPT-3.5-turbo ($0.0005/1K tokens)
   - Complex reasoning patterns → Claude Opus ($15/1M tokens)
   - Code generation → GPT-4 or Claude Sonnet

2. Budget Constraints:
   - User budget exceeded → Route to cheaper model or reject
   - Team budget 80% → Alert + continue

3. Quality Requirements:
   - SLA: high-quality → Premium models only
   - SLA: cost-optimized → Aggressive cheap model routing
```

**Technology:**
- Rule engine: Python with scikit-learn for pattern classification
- ML component: Simple logistic regression for complexity scoring
- Future: Reinforcement learning for optimal routing

### 4. Cost Attribution Engine
**Purpose:** Real-time, multi-dimensional cost tracking and attribution

**Dimensions:**
- User ID
- Team/Department
- Feature/Product
- Environment (dev/staging/prod)
- Model provider
- Cache hit/miss
- Request type (completion/embedding/etc)

**Data Model:**
```sql
-- Primary cost tracking table
CREATE TABLE llm_requests (
    id UUID PRIMARY KEY,
    timestamp TIMESTAMPTZ NOT NULL,
    user_id VARCHAR(255),
    team_id VARCHAR(255),
    feature_tag VARCHAR(255),
    environment VARCHAR(50),

    -- Request details
    model VARCHAR(100),
    provider VARCHAR(50),
    prompt_tokens INT,
    completion_tokens INT,
    total_tokens INT,

    -- Cost calculation
    prompt_cost DECIMAL(12, 6),
    completion_cost DECIMAL(12, 6),
    total_cost DECIMAL(12, 6),

    -- Performance metrics
    latency_ms INT,
    cache_hit BOOLEAN,
    cache_similarity_score DECIMAL(4, 3),

    -- Metadata
    request_metadata JSONB,

    INDEX idx_timestamp (timestamp),
    INDEX idx_user_team (user_id, team_id),
    INDEX idx_environment (environment)
);

-- Aggregated cost views (materialized for performance)
CREATE MATERIALIZED VIEW daily_cost_by_team AS
SELECT
    DATE(timestamp) as date,
    team_id,
    environment,
    SUM(total_cost) as total_cost,
    SUM(total_tokens) as total_tokens,
    COUNT(*) as request_count,
    AVG(cache_hit::int) as cache_hit_rate
FROM llm_requests
GROUP BY DATE(timestamp), team_id, environment;
```

**Storage Strategy:**
- **Hot data (last 7 days):** PostgreSQL with TimescaleDB extension
- **Warm data (8-90 days):** ClickHouse for OLAP queries
- **Cold data (>90 days):** S3 with Parquet format + Athena for ad-hoc queries

### 5. Policy & Governance Engine
**Purpose:** Enforce cost controls and compliance requirements

**Policies:**
```yaml
# Example policy configuration
policies:
  - name: "Team Budget Enforcement"
    type: "budget_limit"
    scope: "team"
    conditions:
      daily_limit: 500.00  # USD
      monthly_limit: 10000.00
    actions:
      at_80_percent: "alert"
      at_100_percent: "throttle"  # Reduce to cheap models
      at_120_percent: "block"

  - name: "Production Environment Controls"
    type: "quality_gate"
    scope: "environment:production"
    conditions:
      min_cache_check: true
      allowed_models: ["gpt-4", "claude-opus-3", "claude-sonnet-3.5"]
    actions:
      violation: "block_and_alert"

  - name: "PII Detection"
    type: "compliance"
    scope: "all"
    conditions:
      scan_for: ["email", "ssn", "credit_card"]
    actions:
      detection: "block_and_log"
```

**Technology:**
- Policy storage: PostgreSQL with JSONB
- Policy evaluation: Python rule engine (OPA alternative: Open Policy Agent for advanced use cases)
- Real-time enforcement: In-memory policy cache

### 6. Real-Time Analytics Pipeline
**Purpose:** Sub-second cost visibility and alerting

**Architecture:**
```
Request → Gateway → Kafka Topic → Stream Processor → Analytics DB → Dashboard
                                      ↓
                                  Alert Engine
```

**Components:**
- **Message Queue:** Apache Kafka (managed: Confluent Cloud or AWS MSK)
- **Stream Processing:** Kafka Streams or Flink for windowed aggregations
- **Analytics DB:** ClickHouse for OLAP (100x faster than PostgreSQL for analytics)
- **Alerting:** Custom service + integrations (Slack, PagerDuty, email)

**Metrics Collected:**
- Cost per minute (rolling window)
- Cache hit rate (5-min average)
- P95/P99 latency by model
- Error rates by provider
- Budget burn rate

### 7. Dashboard & API Layer
**Purpose:** User interface and programmatic access

**Web Dashboard Features:**
- Real-time cost meters (current spend rate)
- Multi-dimensional drill-down (team → user → feature → request)
- Budget tracking with burn-down charts
- Cache efficiency analytics
- Model performance comparisons
- Cost optimization recommendations

**Technology Stack:**
- **Frontend:** React + TypeScript + Recharts/D3.js
- **State Management:** React Query for server state
- **Backend API:** FastAPI with async PostgreSQL
- **Real-time updates:** WebSockets or Server-Sent Events

**API Endpoints:**
```
POST   /v1/gateway/{provider}/{model}  # Proxy LLM requests
GET    /v1/costs/realtime              # Current cost metrics
GET    /v1/costs/by-team/:team_id      # Team cost breakdown
GET    /v1/costs/by-user/:user_id      # User cost breakdown
POST   /v1/policies                    # Create governance policy
GET    /v1/analytics/cache-efficiency  # Cache hit rate analytics
GET    /v1/analytics/model-comparison  # Model cost/performance matrix
POST   /v1/admin/budgets               # Set budget limits
```

## Technology Stack Recommendations

### MVP Stack (6-9 months timeline)
| Component | Technology | Rationale |
|-----------|-----------|-----------|
| Gateway/Proxy | **FastAPI** (Python 3.11+) | Fast development, async support, easy ML integration |
| Cache | **Redis Stack** | Vector search included, familiar, good performance |
| Database | **PostgreSQL 15** + TimescaleDB | Time-series optimization, JSONB support, mature |
| Analytics DB | **ClickHouse** (managed) | 100x faster analytics, perfect for cost aggregations |
| Message Queue | **AWS SQS** → Kafka later | Start simple, migrate to Kafka for scale |
| Frontend | **React** + **TypeScript** | Industry standard, rich ecosystem |
| Deployment | **Docker** + **AWS ECS/Fargate** | Managed containers, auto-scaling |
| Monitoring | **Prometheus** + **Grafana** | Open-source, excellent for metrics |

### Production Stack (Post-MVP)
- Gateway: Migrate critical paths to **Go** for 10x performance
- Cache: **Momento** (managed, zero-ops) or **Weaviate** (advanced vectors)
- Message Queue: **Apache Kafka** (AWS MSK managed)
- Stream Processing: **Apache Flink** for complex event processing
- Multi-region: Active-active deployment with **Consul** for config sync

## Scalability & Performance Targets

### MVP Targets
- **Throughput:** 1,000 req/sec (sufficient for 50M requests/month)
- **Latency:** <50ms overhead (gateway processing)
- **Availability:** 99.5% (single-region)
- **Cost:** <$2,000/month infrastructure (AWS)

### Production Targets (Year 2)
- **Throughput:** 10,000 req/sec (500M requests/month)
- **Latency:** <20ms overhead
- **Availability:** 99.9% (multi-region)
- **Data Retention:** 90 days hot, 2 years warm, unlimited cold

## Security Architecture

### Authentication & Authorization
```
1. API Key Management:
   - Customer receives master key
   - Master key can create sub-keys with scopes
   - Sub-keys for team/user/feature tagging

2. Request Flow:
   Client → API Key Header → Gateway validates → Tag request → Forward to LLM

3. Multi-tenancy Isolation:
   - Database: Row-level security (tenant_id)
   - Cache: Key prefixing (tenant:query_hash)
   - Queues: Topic per tenant (high-volume customers)
```

### Data Privacy
- **Encryption:** TLS 1.3 in transit, AES-256 at rest
- **PII Detection:** Presidio library for scanning prompts
- **Data Retention:** Configurable per tenant (7-90 days)
- **Audit Logs:** Immutable log stream to S3 (compliance)

### Compliance Features (Enterprise Tier)
- SOC 2 Type II readiness
- GDPR data deletion workflows
- HIPAA compliance mode (no prompt logging)

## Cost Infrastructure Breakdown

### AWS Infrastructure Costs (MVP)
```
ECS Fargate (4 vCPU, 8GB RAM):        $150/month
RDS PostgreSQL (db.t3.large):         $120/month
ElastiCache Redis (cache.t3.medium):  $80/month
ClickHouse Cloud (100GB):             $300/month
Application Load Balancer:            $25/month
S3 + CloudWatch:                      $50/month
Data Transfer:                        $100/month
---------------------------------------------
Total:                                ~$825/month

With headroom:                        $1,500/month (MVP)
```

### Operating Margins
- Revenue per 1M requests: $100-1,000 (depends on tier)
- Cost per 1M requests: ~$3 (infrastructure only)
- **Gross Margin:** 95%+ (SaaS typical)

## Risk Assessment & Mitigation

### Technical Risks
| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Cache poisoning attacks | Medium | High | Content validation, rate limiting per key |
| Database scaling issues | High | Medium | Start with TimescaleDB, ClickHouse for analytics |
| LLM provider API changes | High | Medium | Abstraction layer, automated adapter tests |
| Token counting inaccuracies | Medium | High | Use official tokenizer libraries (tiktoken, etc.) |
| Latency overhead >100ms | Medium | Medium | Performance budgets, Go migration plan |

### Business Risks
| Risk | Mitigation |
|------|------------|
| Low initial adoption | Free tier + developer-friendly docs + SDK libraries |
| Price competition | Differentiate on governance features, not just tracking |
| LLM provider direct offerings | Build moat with multi-provider routing, caching IP |

## Development Phases

### Phase 1: Foundation (Months 1-3)
**Deliverables:**
- ✅ Basic proxy gateway (OpenAI + Anthropic support)
- ✅ PostgreSQL cost tracking database
- ✅ Simple Redis cache (exact match only)
- ✅ Basic REST API for cost queries
- ✅ Minimal dashboard (total costs, request counts)

**Team Focus:**
- Backend Engineer 1: Gateway + database schema
- Backend Engineer 2: API + basic analytics
- ML/AI Specialist: Token pricing database + cache design

### Phase 2: Intelligence (Months 4-5)
**Deliverables:**
- ✅ Semantic caching with vector similarity
- ✅ Intelligent routing (rule-based)
- ✅ Multi-dimensional attribution (user/team/feature)
- ✅ Budget policies + alerts
- ✅ Enhanced dashboard with drill-downs

### Phase 3: Scale & Polish (Months 6-9)
**Deliverables:**
- ✅ ClickHouse analytics migration
- ✅ Real-time streaming pipeline (Kafka)
- ✅ Advanced governance policies
- ✅ SDK libraries (Python, Node.js, Java)
- ✅ Enterprise features (SSO, audit logs, custom retention)
- ✅ Load testing to 1,000 req/sec
- ✅ Production security hardening

### Phase 4: GTM Preparation (Month 9)
**Deliverables:**
- ✅ Documentation site
- ✅ Self-service signup flow
- ✅ Billing integration (Stripe)
- ✅ Beta customer onboarding
- ✅ SOC 2 audit preparation

## Success Metrics

### Technical KPIs
- Gateway latency P99 <100ms
- Cache hit rate >40%
- System uptime >99.5%
- Cost attribution accuracy >99.9%

### Business KPIs (First Year)
- 50 beta customers
- 10 paying customers ($50K ARR)
- 100M requests/month processed
- Average customer cost reduction: 25%+

## Next Steps

1. ✅ **Week 1:** Set up development environment + repository structure
2. ✅ **Week 2-4:** Implement basic gateway prototype (OpenAI passthrough)
3. ✅ **Week 5-8:** Add database, basic cost tracking, simple dashboard
4. ✅ **Week 9-12:** Deploy MVP to staging, internal dogfooding

---

**Document Version:** 1.0
**Last Updated:** 2025-11-13
**Author:** Technical Architecture Team
