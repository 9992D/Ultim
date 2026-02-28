import logging
from datetime import datetime, timezone

from sqlalchemy import text

from ultim.db.session import async_session
from ultim.services.redis_streams import consume_stream

logger = logging.getLogger(__name__)


async def process_position(data: dict) -> None:
    """Upsert vessel and insert position into PostgreSQL."""
    mmsi = data.get("mmsi")
    lat = data.get("lat")
    lon = data.get("lon")
    if not mmsi or lat is None or lon is None:
        return

    ts_raw = data.get("ts")
    if isinstance(ts_raw, str):
        ts = datetime.fromisoformat(ts_raw)
    elif isinstance(ts_raw, datetime):
        ts = ts_raw
    else:
        ts = datetime.now(timezone.utc)

    sog = data.get("sog")
    cog = data.get("cog")
    heading = data.get("heading")
    nav_status = data.get("nav_status")

    async with async_session() as session:
        # Upsert vessel
        upsert_vessel = text("""
            INSERT INTO vessels (mmsi, name, flag, ship_type, type_label, callsign,
                                destination, length_m, width_m, draught_m, imo,
                                last_pos, last_sog, last_cog, last_heading, last_nav_status,
                                last_seen, status, risk_score)
            VALUES (:mmsi, :name, :flag, :ship_type, :type_label, :callsign,
                    :destination, :length_m, :width_m, :draught_m, :imo,
                    ST_SetSRID(ST_MakePoint(:lon, :lat), 4326)::geography,
                    :sog, :cog, :heading, :nav_status,
                    :ts, :status, 0.0)
            ON CONFLICT (mmsi) DO UPDATE SET
                name = COALESCE(EXCLUDED.name, vessels.name),
                flag = COALESCE(EXCLUDED.flag, vessels.flag),
                ship_type = COALESCE(EXCLUDED.ship_type, vessels.ship_type),
                type_label = COALESCE(EXCLUDED.type_label, vessels.type_label),
                callsign = COALESCE(EXCLUDED.callsign, vessels.callsign),
                destination = COALESCE(EXCLUDED.destination, vessels.destination),
                length_m = COALESCE(EXCLUDED.length_m, vessels.length_m),
                width_m = COALESCE(EXCLUDED.width_m, vessels.width_m),
                draught_m = COALESCE(EXCLUDED.draught_m, vessels.draught_m),
                imo = COALESCE(EXCLUDED.imo, vessels.imo),
                last_pos = EXCLUDED.last_pos,
                last_sog = COALESCE(EXCLUDED.last_sog, vessels.last_sog),
                last_cog = COALESCE(EXCLUDED.last_cog, vessels.last_cog),
                last_heading = COALESCE(EXCLUDED.last_heading, vessels.last_heading),
                last_nav_status = COALESCE(EXCLUDED.last_nav_status, vessels.last_nav_status),
                last_seen = EXCLUDED.last_seen,
                status = EXCLUDED.status,
                updated_at = NOW()
        """)
        await session.execute(upsert_vessel, {
            "mmsi": mmsi,
            "name": data.get("name") or None,
            "flag": data.get("flag") or None,
            "ship_type": data.get("ship_type"),
            "type_label": data.get("type_label") or None,
            "callsign": data.get("callsign") or None,
            "destination": data.get("destination") or None,
            "length_m": data.get("length_m"),
            "width_m": data.get("width_m"),
            "draught_m": data.get("draught_m"),
            "imo": data.get("imo") or None,
            "lon": lon,
            "lat": lat,
            "sog": sog,
            "cog": cog,
            "heading": heading,
            "nav_status": nav_status,
            "ts": ts,
            "status": data.get("status", "normal"),
        })

        # Insert position (skip for static-only updates)
        if not data.get("static_update"):
            insert_pos = text("""
                INSERT INTO vessel_positions (mmsi, ts, pos, lat, lon, sog, cog, heading, nav_status, source)
                VALUES (:mmsi, :ts,
                        ST_SetSRID(ST_MakePoint(:lon, :lat), 4326)::geography,
                        :lat, :lon, :sog, :cog, :heading, :nav_status, :source)
            """)
            await session.execute(insert_pos, {
                "mmsi": mmsi,
                "ts": ts,
                "lon": lon,
                "lat": lat,
                "sog": sog,
                "cog": cog,
                "heading": heading,
                "nav_status": nav_status,
                "source": data.get("source", "ais"),
            })

        await session.commit()


async def run_worker() -> None:
    """Consume AIS positions from Redis and persist to PostgreSQL."""
    logger.info("AIS worker started — consuming from Redis...")
    async for position in consume_stream(
        group="db-writer", consumer="worker-1"
    ):
        try:
            await process_position(position)
        except Exception:
            logger.exception("Error processing position: %s", position.get("mmsi"))
