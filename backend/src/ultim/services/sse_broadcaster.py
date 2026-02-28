import json
from typing import AsyncIterator

from ultim.services.redis_streams import consume_stream_latest


async def sse_ais_generator() -> AsyncIterator[str]:
    """Generate SSE events from Redis AIS stream."""
    async for position in consume_stream_latest():
        yield f"data: {json.dumps(position)}\n\n"
