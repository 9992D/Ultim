from fastapi import APIRouter, Depends, Query
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from ultim.db.session import get_session
from ultim.models.vessel import PositionSchema

router = APIRouter(prefix="/api/v1")


@router.get("/vessels/{mmsi}/track", response_model=list[PositionSchema])
async def get_vessel_track(
    mmsi: str,
    hours: int = Query(24, le=168),
    session: AsyncSession = Depends(get_session),
):
    query = text("""
        SELECT mmsi, ts, lat, lon, sog, cog, heading, nav_status, source
        FROM vessel_positions
        WHERE mmsi = :mmsi
          AND ts > NOW() - INTERVAL ':hours hours'
        ORDER BY ts ASC
        LIMIT 5000
    """.replace(":hours hours", f"{hours} hours"))
    result = await session.execute(query, {"mmsi": mmsi})
    rows = result.mappings().all()
    return [
        PositionSchema(
            mmsi=r["mmsi"],
            ts=str(r["ts"]),
            lat=r["lat"],
            lon=r["lon"],
            sog=r["sog"],
            cog=r["cog"],
            heading=r["heading"],
            nav_status=r["nav_status"],
            source=r["source"],
        )
        for r in rows
    ]
