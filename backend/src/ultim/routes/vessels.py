from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from ultim.db.session import get_session
from ultim.models.vessel import VesselSchema

router = APIRouter(prefix="/api/v1")

VESSEL_COLUMNS = """
    mmsi, imo, name, flag, ship_type, type_label, length_m, width_m,
    draught_m, callsign, destination,
    ST_Y(last_pos::geometry) as lat, ST_X(last_pos::geometry) as lon,
    last_sog as sog, last_cog as cog, last_heading as heading,
    last_nav_status as nav_status,
    last_seen, risk_score, status
"""


def _row_to_schema(r) -> VesselSchema:
    return VesselSchema(
        mmsi=r["mmsi"],
        imo=r["imo"],
        name=r["name"],
        flag=r["flag"],
        ship_type=r["ship_type"],
        type_label=r["type_label"],
        length_m=r["length_m"],
        width_m=r["width_m"],
        draught_m=r["draught_m"],
        callsign=r["callsign"],
        destination=r["destination"],
        lat=r["lat"] or 0,
        lon=r["lon"] or 0,
        sog=r["sog"],
        cog=r["cog"],
        heading=r["heading"],
        nav_status=r["nav_status"],
        last_seen=str(r["last_seen"]) if r["last_seen"] else None,
        risk_score=r["risk_score"] or 0,
        status=r["status"] or "normal",
    )


@router.get("/vessels", response_model=list[VesselSchema])
async def list_vessels(
    bbox: str | None = Query(None, description="lon_min,lat_min,lon_max,lat_max"),
    limit: int = Query(200, le=1000),
    session: AsyncSession = Depends(get_session),
):
    if bbox:
        parts = [float(x) for x in bbox.split(",")]
        lon_min, lat_min, lon_max, lat_max = parts
        query = text(f"""
            SELECT {VESSEL_COLUMNS}
            FROM vessels
            WHERE last_pos IS NOT NULL
              AND ST_Intersects(
                  last_pos,
                  ST_MakeEnvelope(:lon_min, :lat_min, :lon_max, :lat_max, 4326)::geography
              )
            ORDER BY last_seen DESC
            LIMIT :limit
        """)
        result = await session.execute(query, {
            "lon_min": lon_min, "lat_min": lat_min,
            "lon_max": lon_max, "lat_max": lat_max,
            "limit": limit,
        })
    else:
        query = text(f"""
            SELECT {VESSEL_COLUMNS}
            FROM vessels
            WHERE last_pos IS NOT NULL
            ORDER BY last_seen DESC
            LIMIT :limit
        """)
        result = await session.execute(query, {"limit": limit})

    return [_row_to_schema(r) for r in result.mappings().all()]


@router.get("/vessels/{mmsi}", response_model=VesselSchema)
async def get_vessel(
    mmsi: str,
    session: AsyncSession = Depends(get_session),
):
    query = text(f"""
        SELECT {VESSEL_COLUMNS}
        FROM vessels
        WHERE mmsi = :mmsi
    """)
    result = await session.execute(query, {"mmsi": mmsi})
    row = result.mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="Vessel not found")
    return _row_to_schema(row)
