from datetime import datetime

from geoalchemy2 import Geography
from pydantic import BaseModel
from sqlalchemy import String, SmallInteger, Text, Float, DateTime, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Vessel(Base):
    __tablename__ = "vessels"

    mmsi: Mapped[str] = mapped_column(String(9), primary_key=True)
    imo: Mapped[str | None] = mapped_column(String(7), unique=True, nullable=True)
    name: Mapped[str | None] = mapped_column(Text, nullable=True)
    flag: Mapped[str | None] = mapped_column(String(3), nullable=True)
    ship_type: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    type_label: Mapped[str | None] = mapped_column(Text, nullable=True)
    length_m: Mapped[float | None] = mapped_column(Float, nullable=True)
    width_m: Mapped[float | None] = mapped_column(Float, nullable=True)
    draught_m: Mapped[float | None] = mapped_column(Float, nullable=True)
    callsign: Mapped[str | None] = mapped_column(String(10), nullable=True)
    destination: Mapped[str | None] = mapped_column(Text, nullable=True)
    last_pos = mapped_column(Geography("POINT", srid=4326), nullable=True)
    last_sog: Mapped[float | None] = mapped_column(Float, nullable=True)
    last_cog: Mapped[float | None] = mapped_column(Float, nullable=True)
    last_heading: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    last_nav_status: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    last_seen: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    risk_score: Mapped[float] = mapped_column(Float, default=0.0)
    status: Mapped[str] = mapped_column(Text, default="normal")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class VesselPosition(Base):
    __tablename__ = "vessel_positions"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    mmsi: Mapped[str] = mapped_column(String(9), index=True)
    ts: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    pos = mapped_column(Geography("POINT", srid=4326), nullable=False)
    lat: Mapped[float] = mapped_column(Float, nullable=False)
    lon: Mapped[float] = mapped_column(Float, nullable=False)
    sog: Mapped[float | None] = mapped_column(Float, nullable=True)
    cog: Mapped[float | None] = mapped_column(Float, nullable=True)
    heading: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    nav_status: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    source: Mapped[str] = mapped_column(Text, default="ais")


# Pydantic schemas
class VesselSchema(BaseModel):
    mmsi: str
    imo: str | None = None
    name: str | None = None
    flag: str | None = None
    ship_type: int | None = None
    type_label: str | None = None
    length_m: float | None = None
    width_m: float | None = None
    draught_m: float | None = None
    callsign: str | None = None
    destination: str | None = None
    lat: float = 0.0
    lon: float = 0.0
    sog: float | None = None
    cog: float | None = None
    heading: int | None = None
    nav_status: int | None = None
    last_seen: str | None = None
    risk_score: float = 0.0
    status: str = "normal"

    model_config = {"from_attributes": True}


class PositionSchema(BaseModel):
    mmsi: str
    ts: str
    lat: float
    lon: float
    sog: float | None = None
    cog: float | None = None
    heading: int | None = None
    nav_status: int | None = None
    source: str = "ais"

    model_config = {"from_attributes": True}
