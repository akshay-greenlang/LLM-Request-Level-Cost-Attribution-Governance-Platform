"""
Cost Calculation Service
"""

# Pricing data (as of November 2025)
# TODO: Move to database for easy updates
OPENAI_PRICING = {
    "gpt-3.5-turbo": {
        "prompt_price_per_1k": 0.0005,
        "completion_price_per_1k": 0.0015,
    },
    "gpt-3.5-turbo-16k": {
        "prompt_price_per_1k": 0.001,
        "completion_price_per_1k": 0.002,
    },
    "gpt-4": {
        "prompt_price_per_1k": 0.03,
        "completion_price_per_1k": 0.06,
    },
    "gpt-4-32k": {
        "prompt_price_per_1k": 0.06,
        "completion_price_per_1k": 0.12,
    },
    "gpt-4-turbo-preview": {
        "prompt_price_per_1k": 0.01,
        "completion_price_per_1k": 0.03,
    },
}

ANTHROPIC_PRICING = {
    "claude-3-opus-20240229": {
        "prompt_price_per_1k": 0.015,
        "completion_price_per_1k": 0.075,
    },
    "claude-3-sonnet-20240229": {
        "prompt_price_per_1k": 0.003,
        "completion_price_per_1k": 0.015,
    },
    "claude-3-haiku-20240307": {
        "prompt_price_per_1k": 0.00025,
        "completion_price_per_1k": 0.00125,
    },
}


def calculate_openai_cost(
    model: str, prompt_tokens: int, completion_tokens: int
) -> float:
    """
    Calculate cost for OpenAI request

    Args:
        model: Model name (e.g., "gpt-4")
        prompt_tokens: Number of prompt tokens
        completion_tokens: Number of completion tokens

    Returns:
        Total cost in USD
    """
    if model not in OPENAI_PRICING:
        # Unknown model - use gpt-4 pricing as safe upper bound
        pricing = OPENAI_PRICING["gpt-4"]
    else:
        pricing = OPENAI_PRICING[model]

    prompt_cost = (prompt_tokens / 1000) * pricing["prompt_price_per_1k"]
    completion_cost = (completion_tokens / 1000) * pricing["completion_price_per_1k"]

    return round(prompt_cost + completion_cost, 6)


def calculate_anthropic_cost(
    model: str, prompt_tokens: int, completion_tokens: int
) -> float:
    """Calculate cost for Anthropic request"""
    if model not in ANTHROPIC_PRICING:
        pricing = ANTHROPIC_PRICING["claude-3-opus-20240229"]
    else:
        pricing = ANTHROPIC_PRICING[model]

    prompt_cost = (prompt_tokens / 1000) * pricing["prompt_price_per_1k"]
    completion_cost = (completion_tokens / 1000) * pricing["completion_price_per_1k"]

    return round(prompt_cost + completion_cost, 6)


def get_model_pricing(provider: str, model: str) -> dict:
    """Get pricing information for a model"""
    if provider == "openai":
        return OPENAI_PRICING.get(model, OPENAI_PRICING["gpt-4"])
    elif provider == "anthropic":
        return ANTHROPIC_PRICING.get(
            model, ANTHROPIC_PRICING["claude-3-opus-20240229"]
        )
    else:
        raise ValueError(f"Unknown provider: {provider}")
