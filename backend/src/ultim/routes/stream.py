import json

from fastapi import APIRouter
from starlette.responses import StreamingResponse

from ultim.services.redis_streams import consume_stream_latest

router = APIRouter(prefix="/api/v1")


@router.get("/stream/ais")
async def ais_stream():
    async def event_generator():
        async for position in consume_stream_latest():
            yield f"data: {json.dumps(position)}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
