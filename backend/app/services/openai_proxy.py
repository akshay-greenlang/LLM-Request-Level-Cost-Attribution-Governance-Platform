"""
OpenAI Proxy Service
"""
from typing import AsyncGenerator, Optional
import time
import asyncio
from openai import AsyncOpenAI
import structlog

from app.core.config import settings
from app.services.cost_calculator import calculate_openai_cost
from app.services.cache_service import CacheService

logger = structlog.get_logger()


class OpenAIProxyService:
    """Proxy service for OpenAI API calls"""

    def __init__(
        self,
        customer_id: str,
        team_id: Optional[str] = None,
        user_id: Optional[str] = None,
        tags: Optional[dict] = None,
    ):
        self.customer_id = customer_id
        self.team_id = team_id
        self.user_id = user_id
        self.tags = tags or {}

        self.client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        self.cache_service = CacheService()

    async def chat_completion(self, request_body: dict) -> dict:
        """
        Handle non-streaming chat completion request

        Flow:
        1. Check cache
        2. If cache miss, call OpenAI
        3. Log cost data
        4. Return response
        """
        start_time = time.time()

        # Check cache if enabled
        cached_response = None
        if settings.CACHE_ENABLED:
            cached_response = await self.cache_service.get(request_body)
            if cached_response:
                logger.info(
                    "cache_hit",
                    customer_id=self.customer_id,
                    model=request_body.get("model"),
                )
                # TODO: Log cache hit to database
                return cached_response

        # Cache miss - call OpenAI
        try:
            response = await self.client.chat.completions.create(**request_body)
            response_dict = response.model_dump()

            # Calculate cost
            cost = calculate_openai_cost(
                model=request_body["model"],
                prompt_tokens=response.usage.prompt_tokens,
                completion_tokens=response.usage.completion_tokens,
            )

            latency_ms = int((time.time() - start_time) * 1000)

            # Log to database (async, non-blocking)
            asyncio.create_task(
                self._log_request(
                    model=request_body["model"],
                    prompt_tokens=response.usage.prompt_tokens,
                    completion_tokens=response.usage.completion_tokens,
                    total_cost=cost,
                    latency_ms=latency_ms,
                    cached=False,
                )
            )

            # Store in cache
            if settings.CACHE_ENABLED:
                await self.cache_service.set(request_body, response_dict)

            logger.info(
                "openai_request_completed",
                customer_id=self.customer_id,
                model=request_body["model"],
                cost=cost,
                latency_ms=latency_ms,
            )

            return response_dict

        except Exception as e:
            logger.error(
                "openai_request_failed",
                customer_id=self.customer_id,
                error=str(e),
                exc_info=True,
            )
            raise

    async def stream_chat_completion(
        self, request_body: dict
    ) -> AsyncGenerator[str, None]:
        """
        Handle streaming chat completion request

        Note: Streaming responses cannot be cached effectively in MVP.
        """
        start_time = time.time()
        total_tokens = 0

        try:
            stream = await self.client.chat.completions.create(**request_body)

            async for chunk in stream:
                # Forward chunk to client
                yield f"data: {chunk.model_dump_json()}\n\n"

                # Count tokens (approximate)
                if hasattr(chunk.choices[0].delta, "content"):
                    # TODO: Accurate token counting for streaming
                    total_tokens += 1

            yield "data: [DONE]\n\n"

            latency_ms = int((time.time() - start_time) * 1000)

            # Log request (approximate cost)
            asyncio.create_task(
                self._log_request(
                    model=request_body["model"],
                    prompt_tokens=0,  # TODO: Count prompt tokens
                    completion_tokens=total_tokens,
                    total_cost=0.0,  # TODO: Calculate from tokens
                    latency_ms=latency_ms,
                    cached=False,
                )
            )

        except Exception as e:
            logger.error(
                "openai_stream_failed",
                customer_id=self.customer_id,
                error=str(e),
                exc_info=True,
            )
            raise

    async def _log_request(
        self,
        model: str,
        prompt_tokens: int,
        completion_tokens: int,
        total_cost: float,
        latency_ms: int,
        cached: bool,
    ) -> None:
        """
        Log request to database

        TODO: Implement actual database insertion
        """
        logger.info(
            "logging_llm_request",
            customer_id=self.customer_id,
            team_id=self.team_id,
            user_id=self.user_id,
            model=model,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_cost=total_cost,
            latency_ms=latency_ms,
            cached=cached,
            tags=self.tags,
        )

        # TODO: Insert into PostgreSQL
        # INSERT INTO llm_requests (customer_id, team_id, model, ...) VALUES (...)
