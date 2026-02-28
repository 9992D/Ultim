import json
from typing import AsyncIterator

import redis.asyncio as aioredis

from ultim.config import settings

_redis: aioredis.Redis | None = None

STREAM_AIS = "ais:positions"


async def get_redis() -> aioredis.Redis:
    global _redis
    if _redis is None:
        _redis = aioredis.from_url(settings.redis_url, decode_responses=True)
    return _redis


async def publish_position(data: dict) -> None:
    r = await get_redis()
    await r.xadd(STREAM_AIS, {"data": json.dumps(data)}, maxlen=10000)


async def consume_stream(
    stream: str = STREAM_AIS,
    group: str = "default",
    consumer: str = "worker-1",
    block_ms: int = 2000,
) -> AsyncIterator[dict]:
    r = await get_redis()
    try:
        await r.xgroup_create(stream, group, id="0", mkstream=True)
    except aioredis.ResponseError:
        pass  # group already exists

    while True:
        entries = await r.xreadgroup(
            group, consumer, {stream: ">"}, count=100, block=block_ms
        )
        if entries:
            for _stream_name, messages in entries:
                for msg_id, fields in messages:
                    try:
                        yield json.loads(fields["data"])
                    except (json.JSONDecodeError, KeyError):
                        pass
                    await r.xack(stream, group, msg_id)


async def consume_stream_latest(
    stream: str = STREAM_AIS,
    last_id: str = "$",
    block_ms: int = 5000,
) -> AsyncIterator[dict]:
    """Consume new messages from stream without consumer groups (for SSE)."""
    r = await get_redis()
    current_id = last_id
    while True:
        entries = await r.xread({stream: current_id}, count=50, block=block_ms)
        if entries:
            for _stream_name, messages in entries:
                for msg_id, fields in messages:
                    current_id = msg_id
                    try:
                        yield json.loads(fields["data"])
                    except (json.JSONDecodeError, KeyError):
                        pass
