import redis
import json
            
class RedisClient:
    def __init__(self):
        self.redis_client = redis.StrictRedis(host='localhost', port=6379, db=0)

    def get_data(self, redis_key):
        cached_data = self.redis_client.get(redis_key)
        if cached_data:
            # Data found in cache, return it
            cached_data = json.loads(cached_data)
            return cached_data
        else:
            return None

    def set_data(self, redis_key, data):
        self.redis_client.set(redis_key, data)
        self.redis_client.expire(redis_key, 3600)
        return None