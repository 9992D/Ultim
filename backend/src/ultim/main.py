import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from ultim.config import settings
from ultim.db.session import engine
from ultim.models import Base
from ultim.routes import health, vessels, tracks, stream
from ultim.services.ais_ingestion import start_ais_ingestion
from ultim.services.ais_worker import run_worker

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables
    async with engine.begin() as conn:
        await conn.execute(text("CREATE EXTENSION IF NOT EXISTS postgis"))
        await conn.run_sync(Base.metadata.create_all)
    logger.info("Database tables ready")

    # Start background tasks
    ais_task = asyncio.create_task(start_ais_ingestion())
    worker_task = asyncio.create_task(run_worker())
    logger.info("Background tasks started (AIS ingestion + worker)")

    yield

    # Shutdown
    ais_task.cancel()
    worker_task.cancel()
    try:
        await ais_task
    except asyncio.CancelledError:
        pass
    try:
        await worker_task
    except asyncio.CancelledError:
        pass
    await engine.dispose()
    logger.info("Shutdown complete")


app = FastAPI(
    title="ULTIM API",
    description="Maritime Intelligence Platform",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(vessels.router)
app.include_router(tracks.router)
app.include_router(stream.router)
