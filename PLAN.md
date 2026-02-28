# ULTIM — Plan d'Implémentation v2.0

> Plateforme open-source de renseignement maritime AI-first
> "Un Palantir à la française" — Défense & Renseignement
> Dernière mise à jour : 2026-02-28

---

## 1. Vision et Positionnement

**Mission :** Doter la France et l'Europe d'une plateforme souveraine de renseignement maritime capable de détecter, suivre et analyser les navires à partir de sources multiples (AIS, imagerie satellite, OSINT), avec l'IA au centre.

**Positionnement :**
- Renseignement & défense (type Palantir Gotham + AIP)
- AI & data first
- Client cible : État français et européen
- Full open-source (AGPL-3.0) → modèle open-core futur

**Premier vertical : Maritime Intelligence**
- Détection de navires par imagerie satellite (Sentinel-1/2) + IA (Computer Vision)
- Flux AIS temps réel
- Corrélation AIS/satellite → identification des "dark vessels"
- Analyse de sillage (wake detection) → estimation vitesse/direction
- Enrichissement OSINT (sanctions, corporate, presse, réseaux sociaux)
- Interrogation en langage naturel (Mistral)

---

## 2. Architecture Technique

### 2.1 Stack finale

| Composant | Technologie | Justification |
|---|---|---|
| **Globe / Carte** | MapLibre GL JS + react-map-gl + deck.gl | OSS (BSD), globe projection native, léger, dark theme facile, intégration deck.gl |
| **Frontend** | React 19 + Vite + TypeScript | Écosystème mature, react-map-gl binding natif |
| **State** | Zustand (client) + TanStack Query (serveur) | Léger, pas de boilerplate, séparation claire |
| **UI** | Tailwind CSS + shadcn/ui | Prototypage rapide, dark theme natif |
| **Animations** | Framer Motion | AnimatePresence pour slide-in/out panneaux |
| **Graphiques** | Recharts | Graphiques dans les panneaux de détail |
| **API Gateway** | FastAPI (Python) | Async, typage, OpenAPI auto, cohérence ML |
| **Temps réel** | Redis Streams → SSE (Server-Sent Events) | Simple, unidirectionnel, reconnexion auto |
| **BDD principale** | PostgreSQL 16 + PostGIS + pgvector | 3 fonctions en 1 moteur (relationnel, géo, vecteurs) |
| **Graphe** | Neo4j Community 5 | Cypher expressif, mature |
| **Object Storage** | MinIO | S3-compatible, images satellite |
| **CV / ML** | PyTorch + Ultralytics (YOLOv8/v11) | État de l'art détection objets |
| **LLM** | Mistral (API ou vLLM self-hosted) | Souveraineté française |
| **Orchestration** | Dagster | Asset-based, idéal pipelines ML |
| **Auth** | Keycloak | OIDC/SAML, standard |
| **ACL** | OPA (Open Policy Agent) | Policies as code |
| **CI/CD** | GitHub Actions | Intégré, gratuit OSS |
| **Licence** | AGPL-3.0 | Protection open-core future |

### 2.2 Communication inter-services

```
                    [Frontend React + MapLibre GL]
                         |          ^
                    HTTP/REST       | SSE (temps réel)
                         v          |
                    [API Gateway - FastAPI]
                    /    |    |    \     \
               REST  REST  REST  REST   REST
                /    |      |     \       \
    [AIS       [Satellite [Vessel  [Correlation] [Knowledge
    Ingestion]  Ingestion] Detection]              Graph]
        |           |          |         |            |
        v           v          v         v            v
    [Redis     [MinIO]    [Redis    [PostgreSQL  [Neo4j]
     Streams]              Streams]  + PostGIS]
```

**Redis Streams (event bus) :**
- `ais:positions` — Positions AIS brutes
- `cv:detections` — Détections satellite
- `alerts:new` — Nouvelles alertes
- `feed:events` — Événements feed OSINT

---

## 3. Design UX — Style Polyglobe

### 3.1 Layout

Inspiré de [Polyglobe](https://www.pizzint.watch/polyglobe) — globe-first, dark theme "salle de commandement".

```
┌──────────────────────────────────────────────────────────────────┐
│ ▸ ULTIM              [Zone: Mer Noire ▾]  [Layers ▾]  [⚙]  [?] │  ← TopBar (h-12)
├────────┬─────────────────────────────────────────────────────────┤
│        │                                                         │
│ FEED   │              GLOBE MapLibre GL                          │
│ OSINT  │              (projection globe)                         │
│        │                                                         │
│ ● evt  │         ● vert = AIS concordant                        │
│ ● evt  │         ● rouge = dark vessel (pas d'AIS)              │
│ ● evt  │         ● orange = AIS suspect (spoofing)              │
│ ● evt  │         ▲ bleu = détection satellite                   │
│ ● evt  │         ◆ jaune = alerte                               │
│        │         ─── traces / trajectoires (PathLayer)          │
│ w-80   │         ░░░ heatmaps (HeatmapLayer)                    │
│        │         ▓▓▓ zones EEZ, sanctions (GeoJsonLayer)        │
│        │                                                         │
├────────┴──────────────┬──────────────────────────────────────────┤
│ TIMELINE              │  PANNEAU DÉTAIL (slide-in droit, w-120)  │
│ ◄──────●─────────────►│  [Identité] [Trajectoire] [Graphe]      │
│ ▶ Play  ⏸  Speed: 2x  │  [Sanctions] [OSINT] [Chat AI]         │
│ h-16                  │                                          │
└───────────────────────┴──────────────────────────────────────────┘
```

### 3.2 Style Guide

**Palette :**
```
Background:       #0a0a0f (zinc-950)
Panel BG:         #111118 (semi-transparent, 85% opacity + blur 12px)
Panel Border:     #1e1e2e
Surface:          #18181b
Text Primary:     #e4e4e7 (zinc-200)
Text Secondary:   #a1a1aa (zinc-400)
Text Muted:       #52525b (zinc-600)
Accent Blue:      #3b82f6 (blue-500)
Accent Cyan:      #06b6d4 (cyan-500)
Vessel Green:     #22c55e (green-500)
Vessel Red:       #ef4444 (red-500)
Vessel Orange:    #f97316 (orange-500)
Alert Yellow:     #eab308 (yellow-500)
Detection Blue:   #3b82f6 (blue-500)
```

**Typographie :**
- Données techniques / coordonnées / MMSI : `JetBrains Mono`
- Texte UI / labels : `Inter`

**Effets :**
- Glassmorphism sur tous les panneaux overlay : `bg-[#111118]/85 backdrop-blur-xl border border-white/5`
- Glow sur les points navires : `box-shadow: 0 0 8px <couleur>`
- Pulse animation sur les alertes : scale `1.0 → 1.3 → 1.0` (repeat)
- Slide-in/out panneaux via Framer Motion (spring physics)

### 3.3 Composants React principaux

```
frontend/src/
├── components/
│   ├── globe/
│   │   ├── GlobeView.tsx           # MapLibre GL + globe projection
│   │   ├── DeckGLOverlay.tsx       # Bridge react-map-gl ↔ deck.gl
│   │   ├── layers/
│   │   │   ├── VesselLayer.tsx     # ScatterplotLayer navires (couleur par status)
│   │   │   ├── TrackLayer.tsx      # PathLayer trajectoires
│   │   │   ├── DetectionLayer.tsx  # IconLayer détections satellite
│   │   │   ├── AlertLayer.tsx      # ScatterplotLayer alertes (pulse)
│   │   │   ├── HeatmapLayer.tsx    # HeatmapLayer densité / risque
│   │   │   ├── ZoneLayer.tsx       # GeoJsonLayer EEZ, sanctions zones
│   │   │   └── index.ts
│   │   └── controls/
│   │       ├── LayerToggle.tsx     # Toggle visibilité couches
│   │       ├── ZoneSelector.tsx    # Sélection zone géographique
│   │       └── SearchBar.tsx       # Recherche navire (MMSI, nom, IMO)
│   ├── panels/
│   │   ├── FeedPanel.tsx           # Feed OSINT latéral gauche
│   │   ├── FeedItem.tsx            # Un événement dans le feed
│   │   ├── DetailPanel.tsx         # Panneau détail slide-in droit
│   │   ├── detail-tabs/
│   │   │   ├── IdentityTab.tsx     # Infos navire (nom, MMSI, pavillon, type)
│   │   │   ├── TrackTab.tsx        # Historique de trajectoire + graphique vitesse
│   │   │   ├── GraphTab.tsx        # Graphe de relations (vis-network)
│   │   │   ├── SanctionsTab.tsx    # Résultats screening sanctions
│   │   │   ├── OsintTab.tsx        # Articles/tweets liés
│   │   │   └── ChatTab.tsx         # Chat AI (Mistral)
│   │   └── TimelineBar.tsx         # Barre timeline en bas
│   ├── layout/
│   │   ├── TopBar.tsx              # Barre supérieure
│   │   └── AppLayout.tsx           # Layout principal
│   └── ui/                         # shadcn/ui components
├── stores/
│   ├── mapStore.ts                 # Viewport (lng, lat, zoom, pitch, bearing)
│   ├── layerStore.ts               # Visibilité des couches
│   ├── selectionStore.ts           # Entité sélectionnée, panneau ouvert/fermé
│   ├── filterStore.ts              # Filtres (type navire, pavillon, risque)
│   └── timelineStore.ts            # Timestamp courant, mode live/playback
├── hooks/
│   ├── useAISStream.ts             # SSE connexion flux AIS temps réel
│   ├── useVessels.ts               # TanStack Query — liste navires viewport
│   ├── useVesselTrack.ts           # TanStack Query — trajectoire d'un navire
│   └── useAlerts.ts                # TanStack Query + SSE — alertes
├── services/
│   ├── api.ts                      # Client API (fetch wrapper)
│   └── sse.ts                      # Client SSE générique
├── types/
│   └── index.ts                    # Types TypeScript (Vessel, Detection, Alert...)
├── App.tsx
└── main.tsx
```

### 3.4 Interactions clés

| Action | Résultat |
|---|---|
| Click sur un navire | DetailPanel slide-in depuis la droite avec les infos du navire |
| Click sur le fond | DetailPanel se ferme (slide-out) |
| Hover sur un navire | Tooltip avec nom + MMSI + vitesse + pavillon |
| Scroll molette | Zoom in/out (transition globe → mercator à zoom ~12) |
| Drag | Rotation du globe |
| Toggle layer | Affiche/masque une couche de données |
| Slide timeline | Affiche les positions à un timestamp passé |
| Play timeline | Animation des mouvements des navires dans le temps |
| Recherche | Fly-to vers le navire trouvé + sélection |

---

## 4. Structure du Monorepo

```
/Users/9992d/Dev/Ultim/
├── frontend/                        # React + Vite + MapLibre GL
│   ├── src/                         # (structure détaillée en §3.3)
│   ├── public/
│   │   └── favicon.svg
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   ├── postcss.config.js
│   ├── tsconfig.json
│   ├── package.json
│   └── Dockerfile
│
├── backend/                         # FastAPI
│   ├── src/ultim/
│   │   ├── __init__.py
│   │   ├── main.py                  # App FastAPI + lifespan
│   │   ├── config.py                # Settings (pydantic-settings)
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── vessels.py           # CRUD navires
│   │   │   ├── tracks.py            # Trajectoires
│   │   │   ├── detections.py        # Détections satellite
│   │   │   ├── alerts.py            # Alertes
│   │   │   ├── stream.py            # SSE endpoint temps réel
│   │   │   └── health.py            # Health check
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── vessel.py            # SQLAlchemy + Pydantic
│   │   │   ├── detection.py
│   │   │   ├── alert.py
│   │   │   └── position.py
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── ais_ingestion.py     # Client WebSocket aisstream.io
│   │   │   ├── ais_worker.py        # Consumer Redis → PostgreSQL
│   │   │   ├── redis_streams.py     # Helpers Redis Streams
│   │   │   └── sse_broadcaster.py   # SSE broadcasting
│   │   ├── db/
│   │   │   ├── __init__.py
│   │   │   ├── session.py           # AsyncSession SQLAlchemy
│   │   │   └── migrations/          # Alembic migrations
│   │   └── deps.py                  # FastAPI dependencies
│   ├── tests/
│   ├── alembic.ini
│   ├── pyproject.toml
│   └── Dockerfile
│
├── cv-pipeline/                     # Computer Vision — détection navires
│   ├── src/ultim_cv/
│   │   ├── __init__.py
│   │   ├── ingestion/
│   │   │   ├── __init__.py
│   │   │   ├── copernicus_client.py # API CDSE (STAC + download)
│   │   │   ├── preprocessing.py     # Calibration SAR, cloud masking optique
│   │   │   └── tiling.py            # Découpage en tiles 512x512
│   │   ├── detection/
│   │   │   ├── __init__.py
│   │   │   ├── ship_detector.py     # Classe ShipDetector (YOLO)
│   │   │   ├── tile_processor.py    # Inference par tile + NMS global
│   │   │   └── geo_reference.py     # Pixel coords → lat/lon
│   │   ├── wake/
│   │   │   ├── __init__.py
│   │   │   ├── radon_detector.py    # Détection sillage (Radon Transform)
│   │   │   └── speed_estimator.py   # Estimation vitesse depuis sillage
│   │   ├── correlation/
│   │   │   ├── __init__.py
│   │   │   ├── matcher.py           # Corrélation spatio-temporelle AIS/satellite
│   │   │   ├── classifier.py        # Classification (dark, spoofing, normal)
│   │   │   └── alerter.py           # Génération d'alertes
│   │   ├── models/
│   │   │   └── download_weights.py  # Téléchargement poids pré-entraînés
│   │   └── training/
│   │       ├── train.py             # Fine-tuning YOLO sur SSDD/HRSC
│   │       └── evaluate.py          # Évaluation mAP
│   ├── pyproject.toml
│   └── Dockerfile
│
├── dagster/                         # Orchestration pipelines
│   ├── src/ultim_dagster/
│   │   ├── __init__.py
│   │   ├── assets/
│   │   │   ├── satellite_scenes.py  # Asset : scènes Sentinel téléchargées
│   │   │   ├── ship_detections.py   # Asset : détections navires
│   │   │   └── correlations.py      # Asset : corrélations AIS/satellite
│   │   ├── jobs.py                  # Jobs Dagster
│   │   ├── schedules.py             # Schedules (toutes les 6h par zone)
│   │   └── resources.py             # Ressources (MinIO, PostgreSQL, Redis)
│   ├── pyproject.toml
│   └── Dockerfile
│
├── data/                            # Données statiques
│   ├── zones/                       # GeoJSON zones prédéfinies
│   │   ├── black_sea.geojson
│   │   ├── strait_hormuz.geojson
│   │   └── eez_world.geojson
│   ├── ontology/
│   │   ├── vessel.schema.json       # JSON Schema entités
│   │   ├── organization.schema.json
│   │   └── init.cypher              # Script init Neo4j
│   └── styles/
│       └── dark-globe.json          # Style MapLibre dark theme custom
│
├── infra/
│   ├── docker-compose.yml           # Stack complète
│   ├── docker-compose.deps.yml      # Dépendances seules (dev)
│   ├── .env.example
│   └── scripts/
│       ├── setup.sh                 # Installation dev
│       └── seed-data.py             # Données de test
│
├── docs/
│   ├── architecture.md
│   ├── ontology.md
│   └── CONTRIBUTING.md
│
├── .github/
│   ├── workflows/
│   │   └── ci.yml
│   └── pull_request_template.md
│
├── .gitignore
├── .editorconfig
├── Makefile
├── LICENSE                          # AGPL-3.0
├── README.md
└── PLAN.md                          # Ce fichier
```

---

## 5. Phase 1 — Jour par Jour

### Objectif
Globe MapLibre GL avec navires AIS en temps réel sur la Mer Noire. Click sur un navire → panneau de détail.

### Jour 1 — Init monorepo + infrastructure

**Fichiers à créer :**
- `/.gitignore` — Python + Node + Docker + .env
- `/.editorconfig` — 2 spaces, UTF-8, LF
- `/LICENSE` — AGPL-3.0
- `/README.md` — Titre + description + badges
- `/Makefile` — Commandes dev (dev, build, test, lint)
- `/infra/docker-compose.deps.yml` — PostgreSQL+PostGIS, Redis, Neo4j, MinIO
- `/infra/.env.example` — Variables d'environnement

**Actions :**
```bash
cd /Users/9992d/Dev/Ultim
git init
# Créer les fichiers ci-dessus
docker compose -f infra/docker-compose.deps.yml up -d
```

### Jour 2 — Frontend : Globe vide

**Fichiers à créer :**
- `/frontend/package.json`
- `/frontend/vite.config.ts`
- `/frontend/tsconfig.json`
- `/frontend/tailwind.config.ts`
- `/frontend/postcss.config.js`
- `/frontend/index.html`
- `/frontend/src/main.tsx`
- `/frontend/src/App.tsx`
- `/frontend/src/components/layout/TopBar.tsx`
- `/frontend/src/components/layout/AppLayout.tsx`
- `/frontend/src/components/globe/GlobeView.tsx`
- `/frontend/src/stores/mapStore.ts`
- `/data/styles/dark-globe.json`

**Dépendances :**
```json
{
  "dependencies": {
    "react": "^19.0",
    "react-dom": "^19.0",
    "maplibre-gl": "^5.0",
    "react-map-gl": "^8.0",
    "@deck.gl/core": "^9.0",
    "@deck.gl/layers": "^9.0",
    "@deck.gl/mapbox": "^9.0",
    "zustand": "^5.0",
    "@tanstack/react-query": "^5.0",
    "framer-motion": "^11.0",
    "recharts": "^2.0",
    "lucide-react": "^0.300"
  },
  "devDependencies": {
    "vite": "^6.0",
    "@vitejs/plugin-react": "^4.0",
    "tailwindcss": "^4.0",
    "typescript": "^5.5",
    "@types/react": "^19.0"
  }
}
```

**GlobeView.tsx — Composant central :**
```tsx
import Map from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';

export function GlobeView() {
  return (
    <Map
      initialViewState={{
        longitude: 34.0,   // Mer Noire
        latitude: 43.0,
        zoom: 4,
      }}
      style={{ width: '100%', height: '100%' }}
      mapStyle="/styles/dark-globe.json"  // ou CARTO Dark Matter
      onLoad={(e) => {
        e.target.setProjection({ type: 'globe' });
      }}
    >
      {/* DeckGL overlay + layers ajoutés Phase 1 Jour 4 */}
    </Map>
  );
}
```

**Résultat Jour 2 :** Globe 3D dark theme centré sur la Mer Noire, rotatif.

### Jour 3 — Backend : FastAPI + AIS ingestion

**Fichiers à créer :**
- `/backend/pyproject.toml`
- `/backend/alembic.ini`
- `/backend/src/ultim/__init__.py`
- `/backend/src/ultim/main.py`
- `/backend/src/ultim/config.py`
- `/backend/src/ultim/db/session.py`
- `/backend/src/ultim/models/vessel.py`
- `/backend/src/ultim/models/position.py`
- `/backend/src/ultim/services/ais_ingestion.py`
- `/backend/src/ultim/services/redis_streams.py`
- `/backend/src/ultim/routes/health.py`

**Dépendances Python :**
```toml
[project]
dependencies = [
    "fastapi>=0.115",
    "uvicorn[standard]>=0.30",
    "sqlalchemy[asyncio]>=2.0",
    "asyncpg>=0.30",
    "geoalchemy2>=0.15",
    "redis>=5.0",
    "websockets>=13.0",
    "pydantic-settings>=2.0",
    "alembic>=1.13",
    "httpx>=0.27",
]
```

**ais_ingestion.py — Connecteur aisstream.io :**
```python
import asyncio
import json
import websockets
from ultim.services.redis_streams import publish_position

AISSTREAM_URL = "wss://stream.aisstream.io/v0/stream"

async def connect_ais(api_key: str, bbox: list[list[float]]):
    """Se connecte à aisstream.io et publie dans Redis Streams."""
    subscribe_msg = {
        "APIKey": api_key,
        "BoundingBoxes": [bbox],  # [[lat_min, lon_min], [lat_max, lon_max]]
        "FilterMessageTypes": ["PositionReport", "ShipStaticData"],
    }
    async for ws in websockets.connect(AISSTREAM_URL):
        await ws.send(json.dumps(subscribe_msg))
        async for raw in ws:
            msg = json.loads(raw)
            position = parse_ais_message(msg)
            if position:
                await publish_position(position)
```

**Résultat Jour 3 :** Service qui se connecte à aisstream.io, décode les messages AIS, et les publie dans Redis Streams (`ais:positions`).

### Jour 4 — Frontend : Couche navires + deck.gl

**Fichiers à créer :**
- `/frontend/src/components/globe/DeckGLOverlay.tsx`
- `/frontend/src/components/globe/layers/VesselLayer.tsx`
- `/frontend/src/stores/layerStore.ts`
- `/frontend/src/types/index.ts`

**VesselLayer — ScatterplotLayer deck.gl :**
```tsx
import { ScatterplotLayer } from '@deck.gl/layers';

export function createVesselLayer(vessels: Vessel[]) {
  return new ScatterplotLayer({
    id: 'vessels',
    data: vessels,
    getPosition: (d) => [d.lon, d.lat],
    getRadius: 800,
    getFillColor: (d) => {
      if (d.status === 'dark') return [239, 68, 68];    // rouge
      if (d.status === 'suspect') return [249, 115, 22]; // orange
      return [34, 197, 94];                               // vert
    },
    radiusMinPixels: 3,
    radiusMaxPixels: 12,
    pickable: true,
    onClick: ({ object }) => selectVessel(object),
  });
}
```

**Résultat Jour 4 :** Points colorés sur le globe (données mock), cliquables.

### Jour 5 — Backend : API REST + SSE

**Fichiers à créer :**
- `/backend/src/ultim/routes/vessels.py`
- `/backend/src/ultim/routes/tracks.py`
- `/backend/src/ultim/routes/stream.py`
- `/backend/src/ultim/services/sse_broadcaster.py`
- `/backend/src/ultim/services/ais_worker.py`
- `/backend/src/ultim/deps.py`

**Endpoints :**
```
GET  /api/v1/vessels                    # Navires dans une bbox
GET  /api/v1/vessels/{mmsi}             # Détail navire
GET  /api/v1/vessels/{mmsi}/track       # Trajectoire historique
GET  /api/v1/stream/ais                 # SSE — flux temps réel
GET  /api/v1/health                     # Health check
```

**SSE endpoint :**
```python
from fastapi import APIRouter
from fastapi.responses import StreamingResponse

@router.get("/stream/ais")
async def ais_stream():
    async def event_generator():
        async for position in consume_redis_stream("ais:positions"):
            yield f"data: {position.model_dump_json()}\n\n"
    return StreamingResponse(event_generator(), media_type="text/event-stream")
```

### Jour 6-7 — Connexion frontend ↔ backend

**Fichiers à créer :**
- `/frontend/src/hooks/useAISStream.ts`
- `/frontend/src/hooks/useVessels.ts`
- `/frontend/src/services/api.ts`
- `/frontend/src/services/sse.ts`
- `/frontend/src/stores/selectionStore.ts`

**useAISStream.ts :**
```typescript
export function useAISStream() {
  useEffect(() => {
    const source = new EventSource('/api/v1/stream/ais');
    source.onmessage = (event) => {
      const position = JSON.parse(event.data);
      vesselStore.getState().updatePosition(position);
    };
    return () => source.close();
  }, []);
}
```

**Résultat Jour 7 :** Navires AIS en mouvement temps réel sur le globe.

### Jour 8-9 — Panneaux UI

**Fichiers à créer :**
- `/frontend/src/components/panels/FeedPanel.tsx`
- `/frontend/src/components/panels/FeedItem.tsx`
- `/frontend/src/components/panels/DetailPanel.tsx`
- `/frontend/src/components/panels/detail-tabs/IdentityTab.tsx`
- `/frontend/src/components/panels/detail-tabs/TrackTab.tsx`
- `/frontend/src/components/panels/TimelineBar.tsx`
- `/frontend/src/components/globe/controls/LayerToggle.tsx`
- `/frontend/src/components/globe/controls/SearchBar.tsx`

**DetailPanel avec Framer Motion :**
```tsx
import { motion, AnimatePresence } from 'framer-motion';

export function DetailPanel() {
  const { selectedVessel, isOpen } = useSelectionStore();
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: 480 }}
          animate={{ x: 0 }}
          exit={{ x: 480 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed right-0 top-12 bottom-0 w-[480px]
                     bg-[#111118]/85 backdrop-blur-xl border-l border-white/5"
        >
          {/* Tabs: Identity, Track, Graph, Sanctions, Chat */}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

### Jour 10 — Trajectoires (PathLayer)

**Fichiers à créer :**
- `/frontend/src/components/globe/layers/TrackLayer.tsx`
- `/frontend/src/hooks/useVesselTrack.ts`

**TrackLayer :**
```tsx
import { PathLayer } from '@deck.gl/layers';

export function createTrackLayer(tracks: VesselTrack[]) {
  return new PathLayer({
    id: 'tracks',
    data: tracks,
    getPath: (d) => d.positions.map(p => [p.lon, p.lat]),
    getColor: [59, 130, 246, 150],  // bleu semi-transparent
    widthMinPixels: 2,
    jointRounded: true,
  });
}
```

### Jour 11-12 — Docker Compose complet + polish

**Fichiers à créer :**
- `/infra/docker-compose.yml` (stack complète)
- `/frontend/Dockerfile`
- `/backend/Dockerfile`
- Migrations Alembic initiales

### Jour 13-14 — Tests + documentation + premier commit

- Tests unitaires backend (pytest)
- Tests frontend (Vitest)
- README avec screenshots
- Premier tag : `v0.1.0-alpha`

**Résultat Phase 1 :** Globe 3D dark theme avec navires AIS temps réel en Mer Noire, feed latéral, panneau de détail au clic, trajectoires, timeline.

---

## 6. Pipeline Computer Vision

### Architecture du pipeline

```
[Dagster Orchestrateur]
        │
        │ Trigger (cron 6h ou événement)
        ▼
[Étape 1: Recherche Scènes]
  API Copernicus CDSE (STAC)
  Filtre : bbox Mer Noire, date récente, couverture nuageuse < 20%
        │
        ▼
[Étape 2: Téléchargement]
  Download via CDSE → stockage MinIO (bucket: sentinel-raw/)
  Métadonnées dans PostgreSQL
        │
        ▼
[Étape 3: Preprocessing SAR (Sentinel-1)]
  Calibration radiométrique (σ0)
  Débruitage speckle (filtre Lee / BM3D)
  Correction géométrique
  Découpage en tiles 512×512
  → MinIO (bucket: sentinel-processed/)
        │
        ▼
[Étape 3bis: Preprocessing Optique (Sentinel-2)]
  Correction atmosphérique (L2A)
  Cloud masking (SCL band)
  Découpage en tiles
        │
        ▼
[Étape 4: Détection Navires]
  Modèle : YOLOv8m (Ultralytics)
  Pré-entraîné sur SSDD + HRSC2016
  Inference par tile → NMS global
  → bounding boxes géo-référencées (lat/lon/confiance)
        │
        ▼
[Étape 5: Analyse de Sillage]
  SAR uniquement (Sentinel-1)
  Radon Transform sur ROI autour détection
  Extraction angle sillage (Kelvin wake ~19.5°)
  Estimation vitesse + direction
        │
        ▼
[Étape 6: Publication]
  Conversion pixel → lat/lon (metadata GeoTIFF)
  → Redis Streams (cv:detections)
  → PostgreSQL + PostGIS
  → Trigger service de corrélation
```

### Datasets d'entraînement (ouverts)

| Dataset | Type | Taille | Usage |
|---|---|---|---|
| SSDD | SAR | 1,160 images, 2,456 navires | Fine-tuning principal |
| HRSC2016 | Optique HR | 1,061 images | Entraînement complémentaire |
| xView | Satellite multi-classe | Subset navires | Data augmentation |
| xView3-SAR | SAR (dark vessels) | Sentinel-1, IUU focus | Évaluation dark vessels |
| Airbus Ship Detection | Optique | 200k images (Kaggle) | Pre-training |

---

## 7. Modèle de Données / Ontologie

### PostgreSQL (PostGIS)

```sql
-- Navires
CREATE TABLE vessels (
    mmsi        VARCHAR(9) PRIMARY KEY,
    imo         VARCHAR(7) UNIQUE,
    name        TEXT,
    flag        VARCHAR(3),          -- ISO 3166
    ship_type   SMALLINT,
    type_label  TEXT,                -- "Cargo", "Tanker", etc.
    length_m    REAL,
    width_m     REAL,
    draught_m   REAL,
    callsign    VARCHAR(10),
    destination TEXT,
    last_pos    GEOGRAPHY(POINT, 4326),
    last_seen   TIMESTAMPTZ,
    risk_score  REAL DEFAULT 0,     -- 0.0 - 1.0
    status      TEXT DEFAULT 'normal', -- normal | dark_suspect | spoofing | sanctioned
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Positions AIS (partitionnée par mois)
CREATE TABLE vessel_positions (
    id          UUID DEFAULT gen_random_uuid(),
    mmsi        VARCHAR(9) REFERENCES vessels(mmsi),
    ts          TIMESTAMPTZ NOT NULL,
    pos         GEOGRAPHY(POINT, 4326) NOT NULL,
    sog         REAL,               -- knots
    cog         REAL,               -- degrees
    heading     SMALLINT,
    nav_status  SMALLINT,
    source      TEXT DEFAULT 'ais', -- ais | satellite | fused
    PRIMARY KEY (id, ts)
) PARTITION BY RANGE (ts);

-- Détections satellite
CREATE TABLE satellite_detections (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scene_id        TEXT NOT NULL,
    satellite       TEXT NOT NULL,   -- sentinel1 | sentinel2
    ts              TIMESTAMPTZ NOT NULL,
    pos             GEOGRAPHY(POINT, 4326) NOT NULL,
    confidence      REAL,
    length_est_m    REAL,
    speed_est_kn    REAL,            -- depuis sillage (nullable)
    heading_est     REAL,            -- depuis sillage (nullable)
    wake_detected   BOOLEAN DEFAULT FALSE,
    tile_path       TEXT,            -- chemin MinIO
    model_version   TEXT,
    matched_mmsi    VARCHAR(9) REFERENCES vessels(mmsi),
    match_status    TEXT DEFAULT 'unmatched' -- matched | dark_vessel | unmatched
);

-- Alertes
CREATE TABLE alerts (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alert_type  TEXT NOT NULL,      -- dark_vessel | spoofing | gap | transshipment | sanctions
    severity    TEXT NOT NULL,      -- low | medium | high | critical
    pos         GEOGRAPHY(POINT, 4326),
    vessel_mmsi VARCHAR(9) REFERENCES vessels(mmsi),
    detection_id UUID REFERENCES satellite_detections(id),
    title       TEXT NOT NULL,
    description TEXT,
    metadata    JSONB DEFAULT '{}',
    acknowledged BOOLEAN DEFAULT FALSE,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Index spatiaux
CREATE INDEX idx_positions_pos ON vessel_positions USING GIST (pos);
CREATE INDEX idx_detections_pos ON satellite_detections USING GIST (pos);
CREATE INDEX idx_alerts_pos ON alerts USING GIST (pos);
CREATE INDEX idx_positions_mmsi_ts ON vessel_positions (mmsi, ts DESC);
```

### Neo4j (Knowledge Graph)

```cypher
// Nœuds
CREATE (:Vessel {mmsi, imo, name, flag, ship_type, risk_score})
CREATE (:Organization {name, jurisdiction, reg_number, sanctioned})
CREATE (:Person {name, nationality, dob, sanctioned, pep})
CREATE (:Port {name, country, unlocode, lat, lon})
CREATE (:Flag {code, country, risk_level})
CREATE (:SanctionsList {name, source, updated_at})

// Relations
(:Vessel)-[:OWNED_BY]->(:Organization)
(:Vessel)-[:OPERATED_BY]->(:Organization)
(:Vessel)-[:REGISTERED_UNDER]->(:Flag)
(:Vessel)-[:VISITED {arrival, departure}]->(:Port)
(:Vessel)-[:MET_WITH {ts, pos, duration}]->(:Vessel)
(:Organization)-[:DIRECTED_BY]->(:Person)
(:Organization)-[:SUBSIDIARY_OF]->(:Organization)
(:Organization)-[:SANCTIONED_BY]->(:SanctionsList)
(:Vessel)-[:SANCTIONED_BY]->(:SanctionsList)
(:Person)-[:SANCTIONED_BY]->(:SanctionsList)
```

---

## 8. Service de Corrélation

### Algorithme

1. **Fenêtre spatio-temporelle** — Pour chaque détection satellite (lat, lon, t), chercher toutes les positions AIS dans un rayon R=5 NM et fenêtre W=±30 min
2. **Score de matching** — Distance Haversine + proximité temporelle + cohérence de cap + cohérence de taille
3. **Assignation optimale** — Algorithme Hongrois pour le matching 1-to-1 optimal
4. **Classification :**
   - Détection + AIS concordant → `normal` (vert)
   - Détection sans AIS → `dark_vessel` (rouge)
   - AIS sans détection (zone couverte) → `ais_spoofing` (orange)
   - AIS avec gap > seuil → `ais_gap` (alerte)
   - Deux navires proches > seuil durée → `transshipment` (alerte)

---

## 9. Infrastructure Docker

### docker-compose.deps.yml (dev local)

```yaml
services:
  postgres:
    image: postgis/postgis:16-3.4
    ports: ["5432:5432"]
    environment:
      POSTGRES_DB: ultim
      POSTGRES_USER: ultim
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-ultim_dev}
    volumes:
      - pgdata:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
    command: redis-server --appendonly yes

  minio:
    image: minio/minio:latest
    ports: ["9000:9000", "9001:9001"]
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    volumes:
      - minio-data:/data

  neo4j:
    image: neo4j:5-community
    ports: ["7474:7474", "7687:7687"]
    environment:
      NEO4J_AUTH: neo4j/${NEO4J_PASSWORD:-neo4j_dev}
      NEO4J_PLUGINS: '["apoc"]'
    volumes:
      - neo4j-data:/data

volumes:
  pgdata:
  minio-data:
  neo4j-data:
```

---

## 10. Roadmap

```
Semaine  1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16 17 18 19 20 21 22
Phase 1  ████████████
Phase 2              ██████████████
Phase 3                            ████████
Phase 4                                    ██████████████
Phase 5                                                   ████████
Phase 6                                                            ██████████████
Phase 7                                                                         ████████████
Phase 8                                                                                      ████████████
```

| Phase | Contenu | Semaines |
|---|---|---|
| **1** | Globe MapLibre + AIS temps réel (Mer Noire) + panneaux UI | 1-3 |
| **2** | Pipeline Sentinel + détection navires YOLO + affichage | 4-6 |
| **3** | Corrélation AIS/satellite, dark vessels, alertes | 7-8 |
| **4** | Wake analysis, détection comportements (loitering, STS, spoofing) | 9-11 |
| **5** | Knowledge Graph + OpenSanctions + graphe interactif | 12-13 |
| **6** | Couche AI (Mistral, RAG, chat, NL queries) | 14-17 |
| **7** | Auth (Keycloak), ACL (OPA), audit, multi-tenant | 18-19 |
| **8** | Production (K8s, monitoring, scaling, perf) | 20-22 |

---

## 11. Décisions Architecturales (ADR)

### ADR-001 : MapLibre GL JS au lieu de CesiumJS

**Décision :** MapLibre GL JS v5+ avec projection globe native.

**Justifications :**
1. Plus léger (~200KB vs ~1MB CesiumJS)
2. Globe projection native depuis v5.0.0 via `setProjection({ type: 'globe' })`
3. Dark theme trivial (styles JSON, CARTO Dark basemap)
4. Full open-source BSD-2 (pas de token API obligatoire)
5. Intégration deck.gl mature (MapboxOverlay, mode interleaved)
6. react-map-gl v8 pour le binding React
7. Suffisant pour les Phases 1-6

**Si besoin de vrai 3D terrain :** CesiumJS pourra être ajouté en Phase 8 comme module optionnel.

### ADR-002 : Redis Streams plutôt que Kafka

Pour le MVP. Migration Kafka si volume > 100k msg/sec.

### ADR-003 : PostgreSQL unique (PostGIS + pgvector)

3 fonctions en 1 moteur. TimescaleDB en Phase 8 si > 1B lignes.

### ADR-004 : AGPL-3.0

Oblige la publication des modifications même en SaaS. Les entreprises qui refusent → licence commerciale (modèle open-core).

### ADR-005 : aisstream.io pour les données AIS

Gratuit, WebSocket natif, filtrage géographique. Limité en couverture satellite (océans profonds) → compensé par le pipeline CV.

---

## Annexe A — Zones géographiques prédéfinies

| Zone | Bounding Box [SW, NE] | Intérêt |
|---|---|---|
| Mer Noire | `[40.5, 27.0] - [47.0, 42.0]` | Conflit Ukraine, sanctions Russie |
| Détroit d'Ormuz | `[24.0, 54.0] - [28.0, 58.0]` | Trafic pétrolier, tensions Iran |
| Mer de Chine Sud | `[0.0, 100.0] - [25.0, 125.0]` | Tensions territoriales |
| Méditerranée Est | `[30.0, 22.0] - [38.0, 36.0]` | Libye, Syrie, migration |
| Canal de Suez | `[29.0, 32.0] - [32.0, 33.5]` | Perturbations Houthis |
| Mer Baltique | `[53.0, 10.0] - [66.0, 30.0]` | Câbles sous-marins |

## Annexe B — Sources de données ouvertes

| Source | Données | Accès |
|---|---|---|
| aisstream.io | AIS temps réel mondial | Free WebSocket API |
| Copernicus CDSE | Sentinel-1 SAR, Sentinel-2 optique | Gratuit (ESA) |
| ASF DAAC | Sentinel-1 archive | Gratuit (NASA) |
| Marine Regions | EEZ, mers (GeoJSON) | CC-BY |
| OpenSanctions | Listes sanctions mondiales | API gratuite |
| OpenCorporates | Registres d'entreprises | API |
| GDELT | Événements presse mondiale | API gratuite |
| xView3-SAR | Dataset dark vessels | Open |
| Global Fishing Watch | Données pêche AIS | CC-BY-SA |
| Natural Earth | Fond de carte, frontières | Public Domain |

---

*Fin du plan d'implémentation ULTIM v2.0*
*Dernière mise à jour : 2026-02-28*
