import asyncio
import json
import logging
import math
import random
from datetime import datetime, timezone

import websockets

from ultim.config import settings
from ultim.services.redis_streams import publish_position

logger = logging.getLogger(__name__)

AISSTREAM_URL = "wss://stream.aisstream.io/v0/stream"

# Black Sea bounding box
BLACK_SEA_BBOX = [[40.5, 27.0], [47.0, 42.0]]


# MMSI MID code → ISO 3166 flag (common Black Sea / Mediterranean)
MID_TO_FLAG: dict[str, str] = {
    "201": "AL", "202": "AD", "203": "AT", "205": "BE", "207": "BG", "208": "VA",
    "209": "CY", "210": "CY", "211": "DE", "212": "CY", "213": "GE", "214": "MD",
    "215": "MT", "216": "AM", "218": "DE", "219": "DK", "220": "DK", "224": "ES",
    "225": "ES", "226": "FR", "227": "FR", "228": "FR", "229": "MT", "230": "FI",
    "231": "FO", "232": "GB", "233": "GB", "234": "GB", "235": "GB", "236": "GI",
    "237": "GR", "238": "HR", "239": "GR", "240": "GR", "241": "GR", "242": "MA",
    "243": "HU", "244": "NL", "245": "NL", "246": "NL", "247": "IT", "248": "MT",
    "249": "MT", "250": "IE", "251": "IS", "252": "LI", "253": "LU", "254": "MC",
    "255": "PT", "256": "MT", "257": "NO", "258": "NO", "259": "NO", "261": "PL",
    "263": "PT", "264": "RO", "265": "SE", "266": "SE", "267": "SK", "268": "SM",
    "269": "CH", "270": "CZ", "271": "TR", "272": "TR", "273": "RU", "274": "MK",
    "275": "LV", "276": "EE", "277": "LT", "278": "SI", "279": "RS",
    "301": "AI", "303": "US", "304": "AG", "305": "AG", "306": "CW",
    "307": "AW", "308": "BS", "309": "BS", "310": "BM", "311": "BS",
    "312": "BZ", "314": "BB", "316": "CA", "319": "KY",
    "321": "CR", "323": "CU", "325": "DM", "327": "DO",
    "329": "GP", "330": "GD", "331": "GL", "332": "GT",
    "338": "US", "339": "JM", "341": "KN", "343": "LC",
    "345": "MX", "347": "MQ", "348": "MS", "350": "NI",
    "351": "PA", "352": "PA", "353": "PA", "354": "PA", "355": "PA",
    "356": "PA", "357": "PA", "370": "PA", "371": "PA", "372": "PA", "373": "PA",
    "374": "PA", "375": "VC", "376": "VC", "377": "VC",
    "403": "SA", "405": "BD", "412": "CN", "413": "CN", "414": "CN",
    "416": "TW", "417": "LK", "419": "IN", "422": "IR",
    "428": "MN", "431": "JP", "432": "JP", "436": "KZ",
    "440": "KR", "441": "KR", "443": "PS",
    "450": "AF", "451": "AF",
    "470": "AE", "471": "AE", "472": "TJ",
    "477": "HK", "478": "BA",
    "501": "AQ", "503": "AU",
    "511": "MH", "512": "NZ",
    "525": "ID", "533": "MY", "548": "PH",
    "563": "SG", "564": "SG", "565": "SG", "566": "SG",
    "572": "TH", "574": "VN",
    "601": "ZA", "603": "AO", "613": "MG",
    "616": "KM", "617": "MU",
    "618": "MZ", "619": "MZ", "620": "MZ", "621": "MZ",
    "622": "EG", "624": "ET",
    "625": "ER", "626": "SO", "627": "TZ",
    "636": "LR", "637": "LR",
    "647": "MG",
    "667": "TZ",
    "669": "TZ",
    "670": "TD", "671": "CI", "672": "CM",
    "677": "KM",
}


def flag_from_mmsi(mmsi: str) -> str | None:
    """Derive ISO flag from MMSI MID code."""
    if len(mmsi) >= 3:
        return MID_TO_FLAG.get(mmsi[:3])
    return None


def parse_ais_message(msg: dict) -> dict | None:
    """Parse an aisstream.io message into a flat position dict."""
    msg_type = msg.get("MessageType")

    if msg_type == "PositionReport":
        report = msg.get("Message", {}).get("PositionReport", {})
        meta = msg.get("MetaData", {})
        mmsi = str(meta.get("MMSI", ""))
        return {
            "mmsi": mmsi,
            "name": meta.get("ShipName", "").strip() or None,
            "flag": flag_from_mmsi(mmsi),
            "lat": report.get("Latitude"),
            "lon": report.get("Longitude"),
            "sog": report.get("Sog"),
            "cog": report.get("Cog"),
            "heading": report.get("TrueHeading"),
            "nav_status": report.get("NavigationalStatus"),
            "ts": datetime.now(timezone.utc).isoformat(),
            "source": "ais",
        }
    elif msg_type == "ShipStaticData":
        report = msg.get("Message", {}).get("ShipStaticData", {})
        meta = msg.get("MetaData", {})
        dim = report.get("Dimension", {})
        mmsi = str(meta.get("MMSI", ""))
        return {
            "mmsi": mmsi,
            "name": report.get("Name", "").strip() or meta.get("ShipName", "").strip() or None,
            "imo": str(report.get("ImoNumber", "")) if report.get("ImoNumber") else None,
            "flag": flag_from_mmsi(mmsi),
            "callsign": report.get("CallSign", "").strip() or None,
            "ship_type": report.get("Type"),
            "destination": report.get("Destination", "").strip() or None,
            "length_m": (dim.get("A", 0) + dim.get("B", 0)) or None,
            "width_m": (dim.get("C", 0) + dim.get("D", 0)) or None,
            "draught_m": report.get("MaximumStaticDraught"),
            "lat": meta.get("latitude"),
            "lon": meta.get("longitude"),
            "ts": datetime.now(timezone.utc).isoformat(),
            "source": "ais",
            "static_update": True,
        }
    return None


async def connect_ais() -> None:
    """Connect to aisstream.io and publish positions to Redis."""
    api_key = settings.aisstream_api_key
    bbox_str = settings.ais_bbox
    bbox = json.loads(bbox_str)

    subscribe_msg = {
        "APIKey": api_key,
        "BoundingBoxes": [bbox],
        "FilterMessageTypes": ["PositionReport", "ShipStaticData"],
    }

    logger.info("Connecting to aisstream.io (bbox=%s)...", bbox)

    async for ws in websockets.connect(AISSTREAM_URL):
        try:
            await ws.send(json.dumps(subscribe_msg))
            logger.info("Connected to aisstream.io, receiving AIS data...")
            async for raw in ws:
                msg = json.loads(raw)
                position = parse_ais_message(msg)
                if position and position.get("lat") is not None:
                    await publish_position(position)
        except websockets.ConnectionClosed:
            logger.warning("aisstream.io connection closed, reconnecting...")
            continue
        except Exception:
            logger.exception("aisstream.io error, reconnecting in 5s...")
            await asyncio.sleep(5)


# --- Mock data generator (when no API key) ---

MOCK_VESSELS = [
    # --- Normal AIS vessels (green) ---
    {"mmsi": "273456780", "name": "VOLGA-4007", "flag": "RU", "type_label": "Cargo", "ship_type": 70, "status": "normal"},
    {"mmsi": "636091400", "name": "HOPE STAR", "flag": "LR", "type_label": "Tanker", "ship_type": 80, "status": "normal"},
    {"mmsi": "271000123", "name": "ISTANBUL EXPRESS", "flag": "TR", "type_label": "Container", "ship_type": 71, "status": "normal"},
    {"mmsi": "256789012", "name": "AEGEAN BREEZE", "flag": "GR", "type_label": "Bulk Carrier", "ship_type": 75, "status": "normal"},
    {"mmsi": "272345678", "name": "MARMARA QUEEN", "flag": "TR", "type_label": "Tanker", "ship_type": 80, "status": "normal"},
    {"mmsi": "273112233", "name": "NOVOROSSIYSK", "flag": "RU", "type_label": "Cargo", "ship_type": 70, "status": "normal"},
    {"mmsi": "240456789", "name": "POSEIDON II", "flag": "GR", "type_label": "Passenger", "ship_type": 60, "status": "normal"},
    {"mmsi": "272001456", "name": "BOSPHORUS TRADER", "flag": "TR", "type_label": "Cargo", "ship_type": 70, "status": "normal"},
    {"mmsi": "273998877", "name": "SEVASTOPOL DAWN", "flag": "RU", "type_label": "Tanker", "ship_type": 80, "status": "normal"},
    {"mmsi": "256123456", "name": "OLYMPIA", "flag": "GR", "type_label": "Container", "ship_type": 71, "status": "normal"},
    {"mmsi": "272889900", "name": "ANTALYA STAR", "flag": "TR", "type_label": "Bulk Carrier", "ship_type": 75, "status": "normal"},
    {"mmsi": "273667788", "name": "ROSTOV CARRIER", "flag": "RU", "type_label": "Cargo", "ship_type": 70, "status": "normal"},
    {"mmsi": "240112233", "name": "ATHENA GRACE", "flag": "GR", "type_label": "Tanker", "ship_type": 80, "status": "normal"},
    {"mmsi": "272556677", "name": "TRABZON MERCHANT", "flag": "TR", "type_label": "Cargo", "ship_type": 70, "status": "normal"},
    {"mmsi": "240998877", "name": "IONIAN SEA", "flag": "GR", "type_label": "Bulk Carrier", "ship_type": 75, "status": "normal"},
    {"mmsi": "273334455", "name": "AZOV SPIRIT", "flag": "RU", "type_label": "Tanker", "ship_type": 80, "status": "normal"},
    {"mmsi": "272112233", "name": "SINOP STAR", "flag": "TR", "type_label": "Cargo", "ship_type": 70, "status": "normal"},
    {"mmsi": "240667788", "name": "CRETE VOYAGER", "flag": "GR", "type_label": "Container", "ship_type": 71, "status": "normal"},
    # --- Dark suspect vessels (red) — AIS off / gap detected ---
    {"mmsi": "341567890", "name": "SHADOW RUNNER", "flag": "PA", "type_label": "Cargo", "ship_type": 70, "status": "dark_suspect"},
    {"mmsi": "636445566", "name": "DARK HORIZON", "flag": "LR", "type_label": "Tanker", "ship_type": 80, "status": "dark_suspect"},
    {"mmsi": "677889900", "name": "PHANTOM WAVE", "flag": "KM", "type_label": "Tanker", "ship_type": 80, "status": "dark_suspect"},
    {"mmsi": "312445566", "name": "NIGHT PASSAGE", "flag": "BZ", "type_label": "Cargo", "ship_type": 70, "status": "dark_suspect"},
    # --- Spoofing vessels (orange) — falsified AIS position ---
    {"mmsi": "273000111", "name": "KAZAN TRADER", "flag": "RU", "type_label": "Tanker", "ship_type": 80, "status": "spoofing"},
    {"mmsi": "636778899", "name": "LIBERTY BELL", "flag": "LR", "type_label": "Cargo", "ship_type": 70, "status": "spoofing"},
    {"mmsi": "341222333", "name": "OCEAN GHOST", "flag": "PA", "type_label": "Tanker", "ship_type": 80, "status": "spoofing"},
]


class MockVesselState:
    def __init__(self, vessel: dict):
        self.vessel = vessel
        self.lat = random.uniform(41.0, 46.0)
        self.lon = random.uniform(28.0, 41.0)
        self.sog = random.uniform(5, 18)
        self.cog = random.uniform(0, 360)
        self.heading = int(self.cog)

    def update(self) -> dict:
        # Simulate movement
        speed_deg = self.sog * 0.0001  # rough conversion
        self.lat += speed_deg * math.cos(math.radians(self.cog)) + random.gauss(0, 0.002)
        self.lon += speed_deg * math.sin(math.radians(self.cog)) + random.gauss(0, 0.002)

        # Keep in Black Sea
        self.lat = max(41.0, min(46.0, self.lat))
        self.lon = max(28.0, min(41.0, self.lon))

        # Slight random course changes
        self.cog = (self.cog + random.gauss(0, 3)) % 360
        self.heading = int(self.cog)
        self.sog = max(0.5, min(22, self.sog + random.gauss(0, 0.5)))

        return {
            **self.vessel,
            "lat": round(self.lat, 6),
            "lon": round(self.lon, 6),
            "sog": round(self.sog, 1),
            "cog": round(self.cog, 1),
            "heading": self.heading,
            "nav_status": 0,
            "ts": datetime.now(timezone.utc).isoformat(),
            "source": "mock",
            "status": self.vessel.get("status", "normal"),
        }


async def mock_ais_stream() -> None:
    """Generate mock AIS positions in Black Sea for development."""
    logger.info("Starting mock AIS stream (no API key configured)")
    states = [MockVesselState(v) for v in MOCK_VESSELS]

    # Send initial static data
    for state in states:
        data = state.update()
        data["static_update"] = True
        await publish_position(data)

    while True:
        for state in states:
            data = state.update()
            await publish_position(data)
        await asyncio.sleep(2)


async def start_ais_ingestion() -> None:
    """Start AIS ingestion — real or mock depending on API key."""
    if settings.aisstream_api_key:
        await connect_ais()
    else:
        await mock_ais_stream()
