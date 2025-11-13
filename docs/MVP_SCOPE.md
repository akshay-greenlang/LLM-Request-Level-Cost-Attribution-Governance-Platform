# MVP Scope & Feature Prioritization

## Philosophy: Build the Minimum VIABLE Product
The MVP must deliver immediate value: **reduce LLM costs by 20-30% within first week of deployment**. Everything else is nice-to-have.

## MVP Core Value Proposition
**"See where every dollar goes and cut costs by 30% through intelligent caching and routing"**

---

## ✅ MVP Features (MUST HAVE - Months 1-4)

### 1. Gateway/Proxy (Week 1-6)
**User Story:** "As a developer, I can route my LLM requests through the gateway with zero code changes"

**Requirements:**
- ✅ OpenAI API compatibility (chat completions endpoint)
- ✅ Anthropic API compatibility (messages endpoint)
- ✅ Pass-through mode (forward requests unchanged)
- ✅ API key authentication (customer keys)
- ✅ Basic request/response logging
- ✅ Streaming support (Server-Sent Events)

**Non-Goals for MVP:**
- ❌ AWS Bedrock support (add in Phase 2)
- ❌ Azure OpenAI (add in Phase 2)
- ❌ Image/Vision APIs (add later)
- ❌ Fine-tuning endpoints (add later)

**Acceptance Criteria:**
```bash
# Drop-in replacement test
# Before:
curl https://api.openai.com/v1/chat/completions \
  -H "Authorization: Bearer $OPENAI_KEY" \
  -d '{"model": "gpt-3.5-turbo", "messages": [...]}'

# After (just change URL):
curl https://api.llmcost.io/v1/openai/chat/completions \
  -H "Authorization: Bearer $LLMCOST_KEY" \
  -d '{"model": "gpt-3.5-turbo", "messages": [...]}'
```

**Technical Implementation:**
```python
# Minimal gateway pseudocode
@app.post("/v1/openai/chat/completions")
async def proxy_openai(request: Request, api_key: str = Depends(validate_key)):
    # 1. Extract customer metadata from API key
    customer_id, team_id = decode_api_key(api_key)

    # 2. Parse request
    body = await request.json()

    # 3. Forward to OpenAI
    response = await openai_client.chat.completions.create(**body)

    # 4. Log cost data (async, non-blocking)
    asyncio.create_task(log_cost_event({
        "customer_id": customer_id,
        "team_id": team_id,
        "model": body["model"],
        "prompt_tokens": response.usage.prompt_tokens,
        "completion_tokens": response.usage.completion_tokens,
        "cost": calculate_cost(response.usage, body["model"])
    }))

    # 5. Return response
    return response
```

### 2. Cost Tracking Database (Week 4-8)
**User Story:** "As a team lead, I can see real-time cost breakdown by user, team, and model"

**Schema (Simplified for MVP):**
```sql
-- Core table
CREATE TABLE llm_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    timestamp TIMESTAMPTZ DEFAULT NOW(),

    -- Attribution
    customer_id VARCHAR(100) NOT NULL,
    team_id VARCHAR(100),
    user_id VARCHAR(100),
    tags JSONB,

    -- Request details
    provider VARCHAR(50),      -- 'openai', 'anthropic'
    model VARCHAR(100),
    prompt_tokens INT,
    completion_tokens INT,
    total_tokens INT,

    -- Cost
    total_cost DECIMAL(12, 6),

    -- Performance
    latency_ms INT,
    cached BOOLEAN DEFAULT false,

    INDEX idx_customer_time (customer_id, timestamp DESC),
    INDEX idx_team_time (team_id, timestamp DESC)
);

-- Pricing table (updated weekly)
CREATE TABLE model_pricing (
    provider VARCHAR(50),
    model VARCHAR(100),
    prompt_price_per_1k DECIMAL(10, 6),
    completion_price_per_1k DECIMAL(10, 6),
    effective_date DATE,
    PRIMARY KEY (provider, model, effective_date)
);
```

**Cost Calculation Logic:**
```python
def calculate_cost(usage, model, provider):
    pricing = get_latest_pricing(provider, model)

    prompt_cost = (usage.prompt_tokens / 1000) * pricing.prompt_price_per_1k
    completion_cost = (usage.completion_tokens / 1000) * pricing.completion_price_per_1k

    return prompt_cost + completion_cost
```

### 3. Basic Caching (Week 6-10)
**User Story:** "As a product team, duplicate requests cost us $0 instead of $0.02 each"

**MVP Cache Strategy:**
- Start with **exact match** caching only (semantic caching in Phase 2)
- Cache key: `hash(model + prompt + temperature + max_tokens)`
- TTL: 24 hours (configurable per customer)
- Storage: Redis

**Implementation:**
```python
def get_cache_key(request):
    # Normalize request for consistent hashing
    normalized = {
        "model": request.model,
        "messages": request.messages,
        "temperature": request.temperature or 0.7,
        "max_tokens": request.max_tokens
    }
    return hashlib.sha256(json.dumps(normalized, sort_keys=True).encode()).hexdigest()

async def cached_llm_call(request):
    cache_key = get_cache_key(request)

    # Try cache
    cached_response = await redis.get(cache_key)
    if cached_response:
        return json.loads(cached_response), True  # True = cache hit

    # Call LLM
    response = await call_llm_provider(request)

    # Store in cache
    await redis.setex(cache_key, 86400, json.dumps(response))

    return response, False  # False = cache miss
```

**Success Metric:** 15-25% cache hit rate for typical applications

### 4. Dashboard - Phase 1 (Week 8-12)
**User Story:** "As a CTO, I can see our LLM spend in real-time and identify cost hotspots"

**MVP Dashboard Views:**

**A. Real-Time Cost Overview**
```
┌─────────────────────────────────────────────────┐
│  LLM Costs - Today                              │
│                                                 │
│  $127.43                  ↑ +$12.35 vs yesterday│
│                                                 │
│  Requests: 45,234         Cache Hit Rate: 23%  │
└─────────────────────────────────────────────────┘
```

**B. Cost Breakdown Table**
```
Team          | Today    | This Month | Top Model
--------------|----------|------------|----------------
Engineering   | $67.20   | $1,234.00  | gpt-4
Product       | $34.12   | $892.00    | gpt-3.5-turbo
Marketing     | $26.11   | $456.00    | claude-sonnet
```

**C. Time Series Chart**
- X-axis: Time (last 7 days)
- Y-axis: Cost ($)
- Lines: One per team

**Tech Stack:**
- Frontend: React + Recharts (simple charting)
- API: FastAPI endpoints
- Queries: Direct PostgreSQL (no ClickHouse yet for MVP)

**API Endpoints:**
```
GET /api/v1/dashboard/overview
    → { total_cost_today, request_count, cache_hit_rate }

GET /api/v1/dashboard/costs/by-team?start_date=...&end_date=...
    → [ { team_id, total_cost, request_count, top_model }, ... ]

GET /api/v1/dashboard/costs/timeseries?granularity=hour
    → [ { timestamp, total_cost, request_count }, ... ]
```

### 5. API Key Management (Week 3-5)
**User Story:** "As a customer, I can create API keys with team/user tags for attribution"

**Key Structure:**
```
llmc_<customer_id>_<random_32_chars>

Example: llmc_cust_abc123_kj3h4k5j6h7k8l9m0n1b2v3c4x5z6a
```

**Metadata Attached to Keys:**
```json
{
  "key_id": "key_xyz789",
  "customer_id": "cust_abc123",
  "team_id": "team_engineering",
  "user_id": "user_john@example.com",  // optional
  "tags": {
    "environment": "production",
    "feature": "chatbot"
  },
  "created_at": "2025-11-13T10:00:00Z",
  "expires_at": null  // null = never expires
}
```

**Dashboard Features:**
- Create new keys
- List existing keys
- Revoke keys
- View usage by key

### 6. Basic Cost Alerts (Week 10-12)
**User Story:** "As a finance lead, I get Slack alerts when daily spend exceeds $500"

**MVP Alert Types:**
- Daily spend threshold exceeded
- Team budget threshold exceeded (80%, 100%)
- Unusual spike detected (>2x average)

**Alert Channels:**
- Email (SendGrid)
- Slack webhook
- (PagerDuty in Phase 2)

**Configuration:**
```yaml
alerts:
  - type: daily_threshold
    threshold: 500.00
    channels: [email, slack]

  - type: team_budget
    team_id: team_engineering
    monthly_budget: 10000.00
    alert_at: [80, 100]
    channels: [slack]
```

---

## 🔄 Phase 2 Features (Months 5-6)

### 1. Semantic Caching
- Vector embeddings for query similarity
- Configurable similarity threshold (0.90-0.98)
- Expected improvement: 30-40% cache hit rate (vs 15-25% exact match)

### 2. Intelligent Routing
**Rule-Based Router (not ML yet):**
```python
def route_request(request):
    # Simple heuristics
    if len(request.messages[-1].content) < 100:
        return "gpt-3.5-turbo"  # Simple query → cheap model

    if "code" in request.messages[-1].content.lower():
        return "gpt-4"  # Code generation → smart model

    if request.team_budget_remaining < 100:
        return "gpt-3.5-turbo"  # Low budget → cheap model

    return request.model  # Use requested model
```

### 3. Multi-Provider Support
- AWS Bedrock (Claude via Bedrock)
- Azure OpenAI
- Unified API across all providers

### 4. Advanced Dashboard
- Cost forecasting (linear projection)
- Model comparison matrix (cost vs latency vs quality)
- User-level drill-downs

---

## 🚀 Phase 3 Features (Months 7-9)

### 1. Real-Time Streaming Analytics
- Kafka + ClickHouse migration
- Sub-second dashboard updates
- Complex event processing (fraud detection)

### 2. Advanced Governance
- Custom policy DSL
- Approval workflows for high-cost requests
- Compliance features (PII detection, data residency)

### 3. SDK Libraries
```python
# Python SDK example
from llmcost import LLMCostClient

client = LLMCostClient(api_key="llmc_...")

response = client.openai.chat.completions.create(
    model="gpt-4",
    messages=[{"role": "user", "content": "Hello"}],
    tags={"feature": "customer-support", "user_id": "user_123"}
)
```

### 4. Self-Service Billing
- Stripe integration
- Usage-based pricing
- Automated invoicing

---

## ❌ Out of Scope (V1.0)

### Features We Will NOT Build (Yet)
1. **Fine-tuning management** - Complex, small market initially
2. **Prompt engineering tools** - Crowded market (LangChain, etc.)
3. **Model evaluation/testing** - Different product category
4. **Dataset management** - Not core to cost attribution
5. **Custom model hosting** - Infrastructure-heavy
6. **Mobile apps** - Web-first strategy
7. **AI-powered insights** - Add after data accumulation
8. **Multi-cloud deployment** - Start AWS-only

### Integrations We Will NOT Build (Initially)
1. Jira/Linear integration
2. DataDog/New Relic integration
3. Kubernetes operator
4. Terraform provider
5. CI/CD plugins

**Rationale:** Focus on core value (cost attribution), avoid feature bloat

---

## MVP Success Criteria

### Technical Metrics (Month 4)
- ✅ Gateway handles 100 req/sec without errors
- ✅ P99 latency <100ms overhead
- ✅ Cache hit rate >15% (exact match)
- ✅ Cost calculation accuracy >99%
- ✅ Zero data loss (all requests logged)

### Business Metrics (Month 4)
- ✅ 5 beta customers using in production
- ✅ 1M requests processed
- ✅ Average customer cost reduction: >20%
- ✅ Customer satisfaction score: >8/10

### Go/No-Go Decision (Month 4)
**Proceed to Phase 2 if:**
1. 3+ beta customers reporting cost savings >20%
2. Technical metrics met
3. No critical bugs in backlog
4. Team velocity >80% of planned

**Pivot if:**
1. Cache hit rate <10% (suggests wrong approach)
2. Customers report latency issues (P99 >200ms)
3. No clear customer demand for Phase 2 features

---

## Development Principles

### 1. Ruthless Prioritization
- Every feature must answer: "Does this reduce customer LLM costs?"
- If no, defer to later phase

### 2. Buy vs Build
- **Buy:** Monitoring (Grafana Cloud), error tracking (Sentry), email (SendGrid)
- **Build:** Gateway, cost attribution, caching logic (core IP)

### 3. Fake It Till You Make It
- Month 1-2: Manual pricing updates (vs automated scraping)
- Month 1-3: Daily batch analytics (vs real-time streaming)
- Month 1-4: Rule-based routing (vs ML models)

### 4. Instrumentation First
- Every feature ships with metrics
- Datadog/Prometheus from day 1
- Can't optimize what you don't measure

---

## MVP Timeline (16 Weeks)

### Weeks 1-4: Foundation
- Setup: Repo, CI/CD, staging environment
- Gateway: Basic OpenAI proxy
- Database: Schema + migrations
- API keys: Generation + validation

### Weeks 5-8: Core Features
- Caching: Exact match Redis cache
- Dashboard: Real-time cost overview
- Cost tracking: Complete attribution pipeline
- API: Basic cost query endpoints

### Weeks 9-12: Polish
- Alerts: Email + Slack integration
- Dashboard: Team breakdowns + charts
- Testing: Load testing to 100 req/sec
- Docs: API documentation + integration guide

### Weeks 13-16: Beta Preparation
- Security: Penetration testing
- Performance: Optimization pass
- Onboarding: Self-service signup flow
- Beta launch: 5 design partners

---

## Resource Allocation (2-3 Engineers)

### Backend Engineer 1 (Full-time)
- Weeks 1-8: Gateway + database
- Weeks 9-16: API + caching

### Backend Engineer 2 (Full-time)
- Weeks 1-8: Dashboard backend + auth
- Weeks 9-16: Alerts + analytics

### ML/AI Specialist (50% time, Weeks 5-16)
- Pricing database maintenance
- Cache algorithm design
- Router logic (Phase 2 prep)
- ML model evaluation

### Fractional Roles
- **DevOps (10%):** AWS setup, CI/CD, monitoring
- **Frontend (25%):** Dashboard UI (weeks 8-14)
- **Designer (10%):** Dashboard UX (weeks 6-8)

---

## Next Steps to Start Development

1. **Week 1 Day 1-2:** Repository structure + tech stack setup
2. **Week 1 Day 3-5:** Gateway skeleton (FastAPI) + hello world
3. **Week 2:** OpenAI proxy working end-to-end
4. **Week 3:** Database + basic cost logging
5. **Week 4:** First internal dashboard (ugly but functional)

---

**Document Version:** 1.0
**Last Updated:** 2025-11-13
