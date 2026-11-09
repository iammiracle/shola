import json
import logging
import os

import redis

logger = logging.getLogger(__name__)

CACHE_TTL_SECONDS = 3600


class RedisClient:
    """Optional cache.

    Caching is off unless REDIS_URL is set (for example redis://localhost:6379/0).
    Any Redis error is logged and treated as a cache miss, so requests still
    succeed when Redis is down.
    """

    _client = None
    _initialised = False

    def __init__(self):
        if not RedisClient._initialised:
            url = os.getenv("REDIS_URL")
            RedisClient._client = redis.Redis.from_url(url) if url else None
            RedisClient._initialised = True
        self.redis_client = RedisClient._client

    def get_data(self, redis_key):
        if self.redis_client is None:
            return None
        try:
            cached_data = self.redis_client.get(redis_key)
        except redis.RedisError as e:
            logger.warning("Redis get failed, skipping cache: %s", e)
            return None
        return json.loads(cached_data) if cached_data else None

    def set_data(self, redis_key, data):
        if self.redis_client is None:
            return None
        try:
            self.redis_client.set(redis_key, data, ex=CACHE_TTL_SECONDS)
        except redis.RedisError as e:
            logger.warning("Redis set failed, skipping cache: %s", e)
        return None
