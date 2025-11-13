"""
Authentication and Authorization
"""
from fastapi import Header, HTTPException
from typing import Optional
import hashlib


async def verify_api_key(authorization: str = Header(...)) -> dict:
    """
    Verify API key from Authorization header

    Expected format: Bearer llmc_<customer_id>_<random>
    """
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    api_key = authorization.replace("Bearer ", "")

    if not api_key.startswith("llmc_"):
        raise HTTPException(status_code=401, detail="Invalid API key format")

    # TODO: Implement actual database lookup
    # For now, extract customer_id from key structure
    try:
        parts = api_key.split("_")
        if len(parts) < 3:
            raise HTTPException(status_code=401, detail="Invalid API key format")

        customer_id = parts[1]

        # TODO: Query database for full key metadata
        # For now, return mock data
        return {
            "customer_id": customer_id,
            "team_id": "team_default",
            "user_id": None,
            "tags": {},
            "is_admin": False,
        }

    except Exception:
        raise HTTPException(status_code=401, detail="Invalid API key")


async def verify_admin_key(authorization: str = Header(...)) -> dict:
    """
    Verify admin API key

    Admin keys have additional privileges for managing keys, budgets, alerts.
    """
    key_data = await verify_api_key(authorization)

    # TODO: Check if key has admin privileges in database
    # For now, assume all keys are admin for development
    key_data["is_admin"] = True

    if not key_data["is_admin"]:
        raise HTTPException(status_code=403, detail="Admin privileges required")

    return key_data


def hash_api_key(api_key: str) -> str:
    """
    Hash an API key for secure storage

    Uses SHA-256 hashing. Keys are never stored in plain text.
    """
    return hashlib.sha256(api_key.encode()).hexdigest()
