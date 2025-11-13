"""
Cache Service using Redis
"""
import hashlib
import json
from typing import Optional
import redis.asyncio as redis
import structlog

from app.core.config import settings

logger = structlog.get_logger()


class CacheService:
    """
    Cache service for LLM responses

    MVP: Exact match caching using request hash
    Phase 2: Semantic caching using vector similarity
    """

    def __init__(self) -> None:
        self.redis_client: Optional[redis.Redis] = None

    async def _get_client(self) -> redis.Redis:
        """Get Redis client (lazy initialization)"""
        if self.redis_client is None:
            self.redis_client = redis.from_url(
                settings.REDIS_URL,
                encoding="utf-8",
                decode_responses=True,
            )
        return self.redis_client

    def _generate_cache_key(self, request_body: dict) -> str:
        """
        Generate cache key from request

        Normalizes request to ensure consistent hashing:
        - Sorts dict keys
        - Handles default values (temperature, max_tokens, etc.)
        """
        # Normalize request for consistent hashing
        normalized = {
            "model": request_body["model"],
            "messages": request_body["messages"],
            "temperature": request_body.get("temperature", 0.7),
            "max_tokens": request_body.get("max_tokens"),
            "top_p": request_body.get("top_p", 1.0),
        }

        # Create deterministic JSON string
        json_str = json.dumps(normalized, sort_keys=True)

        # Hash to create cache key
        hash_digest = hashlib.sha256(json_str.encode()).hexdigest()

        return f"llm_cache:{hash_digest}"

    async def get(self, request_body: dict) -> Optional[dict]:
        """
        Get cached response if it exists

        Returns:
            Cached response dict or None if not found
        """
        if not settings.CACHE_ENABLED:
            return None

        try:
            client = await self._get_client()
            cache_key = self._generate_cache_key(request_body)

            cached_json = await client.get(cache_key)

            if cached_json:
                logger.debug("cache_hit", cache_key=cache_key)
                return json.loads(cached_json)

            logger.debug("cache_miss", cache_key=cache_key)
            return None

        except Exception as e:
            logger.error("cache_get_error", error=str(e), exc_info=True)
            # On cache errors, return None (fail open)
            return None

    async def set(self, request_body: dict, response: dict) -> None:
        """
        Store response in cache

        Args:
            request_body: Original request
            response: LLM response to cache
        """
        if not settings.CACHE_ENABLED:
            return

        try:
            client = await self._get_client()
            cache_key = self._generate_cache_key(request_body)

            # Store with TTL
            await client.setex(
                cache_key,
                settings.CACHE_TTL_SECONDS,
                json.dumps(response),
            )

            logger.debug(
                "cache_set",
                cache_key=cache_key,
                ttl=settings.CACHE_TTL_SECONDS,
            )

        except Exception as e:
            logger.error("cache_set_error", error=str(e), exc_info=True)
            # On cache errors, continue (fail open)

    async def invalidate(self, pattern: str = "*") -> int:
        """
        Invalidate cache entries matching pattern

        Args:
            pattern: Redis key pattern (default: all keys)

        Returns:
            Number of keys deleted
        """
        try:
            client = await self._get_client()
            cursor = 0
            deleted = 0

            while True:
                cursor, keys = await client.scan(
                    cursor=cursor, match=f"llm_cache:{pattern}", count=100
                )

                if keys:
                    deleted += await client.delete(*keys)

                if cursor == 0:
                    break

            logger.info("cache_invalidated", pattern=pattern, deleted=deleted)
            return deleted

        except Exception as e:
            logger.error("cache_invalidate_error", error=str(e), exc_info=True)
            return 0
