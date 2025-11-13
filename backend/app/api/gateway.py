"""
Gateway API Routes - Proxy LLM requests
"""
from fastapi import APIRouter, Request, Depends, HTTPException
from fastapi.responses import StreamingResponse
import structlog

from app.services.openai_proxy import OpenAIProxyService
from app.services.anthropic_proxy import AnthropicProxyService
from app.core.auth import verify_api_key

logger = structlog.get_logger()

router = APIRouter()


@router.post("/openai/chat/completions")
async def proxy_openai_chat(
    request: Request,
    api_key_data: dict = Depends(verify_api_key),
) -> dict:
    """
    Proxy OpenAI chat completions API

    This endpoint is a drop-in replacement for OpenAI's API.
    Just change the base URL and use your LLMCost API key.
    """
    try:
        body = await request.json()

        # Initialize OpenAI proxy service
        proxy_service = OpenAIProxyService(
            customer_id=api_key_data["customer_id"],
            team_id=api_key_data.get("team_id"),
            user_id=api_key_data.get("user_id"),
            tags=api_key_data.get("tags", {}),
        )

        # Check if streaming is requested
        if body.get("stream", False):
            return StreamingResponse(
                proxy_service.stream_chat_completion(body),
                media_type="text/event-stream",
            )

        # Non-streaming request
        response = await proxy_service.chat_completion(body)
        return response

    except Exception as e:
        logger.error(
            "openai_proxy_error",
            customer_id=api_key_data.get("customer_id"),
            error=str(e),
            exc_info=True,
        )
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/anthropic/messages")
async def proxy_anthropic_messages(
    request: Request,
    api_key_data: dict = Depends(verify_api_key),
) -> dict:
    """
    Proxy Anthropic messages API

    Drop-in replacement for Anthropic's Claude API.
    """
    try:
        body = await request.json()

        # Initialize Anthropic proxy service
        proxy_service = AnthropicProxyService(
            customer_id=api_key_data["customer_id"],
            team_id=api_key_data.get("team_id"),
            user_id=api_key_data.get("user_id"),
            tags=api_key_data.get("tags", {}),
        )

        # Check if streaming is requested
        if body.get("stream", False):
            return StreamingResponse(
                proxy_service.stream_messages(body),
                media_type="text/event-stream",
            )

        # Non-streaming request
        response = await proxy_service.messages(body)
        return response

    except Exception as e:
        logger.error(
            "anthropic_proxy_error",
            customer_id=api_key_data.get("customer_id"),
            error=str(e),
            exc_info=True,
        )
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/models")
async def list_supported_models(
    api_key_data: dict = Depends(verify_api_key),
) -> dict:
    """
    List all supported LLM models with pricing information
    """
    # TODO: Implement model listing from database
    return {
        "models": [
            {
                "id": "gpt-3.5-turbo",
                "provider": "openai",
                "prompt_price_per_1k": 0.0005,
                "completion_price_per_1k": 0.0015,
            },
            {
                "id": "gpt-4",
                "provider": "openai",
                "prompt_price_per_1k": 0.03,
                "completion_price_per_1k": 0.06,
            },
            {
                "id": "claude-3-sonnet-20240229",
                "provider": "anthropic",
                "prompt_price_per_1k": 0.003,
                "completion_price_per_1k": 0.015,
            },
        ]
    }
