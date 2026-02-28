# ULTIM

**Plateforme open-source de renseignement maritime AI-first**

[![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Frontend](https://img.shields.io/badge/Frontend-React%2019%20%2B%20MapLibre%20GL-61DAFB)](frontend/)
[![Backend](https://img.shields.io/badge/Backend-FastAPI%20%2B%20PostGIS-009688)](backend/)

> "Un Palantir à la française" — Globe interactif avec suivi AIS temps réel, détection satellite, et analyse de renseignement maritime.

## Aperçu

ULTIM est une plateforme souveraine de renseignement maritime capable de détecter, suivre et analyser les navires à partir de sources multiples (AIS, imagerie satellite, OSINT), avec l'IA au centre.

### Fonctionnalités Phase 1

- Globe 3D MapLibre GL (projection globe, dark theme "salle de commandement")
- Flux AIS temps réel via [aisstream.io](https://aisstream.io) (WebSocket → Redis Streams → SSE)
- Couche navires deck.gl avec code couleur par statut (vert/rouge/orange)
- Panneau de détail slide-in (identité, trajectoire, graphique vitesse)
- Feed d'événements latéral avec alertes dark vessels / spoofing
- Timeline interactive
- Recherche navire par MMSI, nom, IMO
- API REST complète (navires, trajectoires, stream SSE)

## Quick Start

### Prérequis

- Node.js >= 20, pnpm
- Python >= 3.12, [uv](https://docs.astral.sh/uv/)
- Docker + Docker Compose

### 1. Infrastructure

```bash
make deps
```

Lance PostgreSQL + PostGIS, Redis et MinIO via Docker Compose.

### 2. Configuration

```bash
cp infra/.env.example backend/.env
```

Renseigne ta clé API aisstream.io (gratuite sur https://aisstream.io) dans `backend/.env` :

```
AISSTREAM_API_KEY=ta_cle_ici
```

Sans clé, le backend démarre avec des données mock (navires simulés en Mer Noire).

### 3. Backend

```bash
make api
```

L'API démarre sur http://localhost:8000. Les tables sont créées automatiquement au premier lancement.

### 4. Frontend

```bash
cd frontend && pnpm install
make dev
```

Ouvre http://localhost:5173 — globe 3D dark centré sur la Mer Noire avec navires AIS en temps réel.

## Architecture

```
┌──────────────────────────────────────────────────────┐
│                Frontend (React 19 + Vite)             │
│          MapLibre GL + deck.gl + Zustand              │
│                    :5173                              │
└──────────────┬───────────────────┬───────────────────┘
               │ REST              │ SSE
               ▼                   ▼
┌──────────────────────────────────────────────────────┐
│              Backend (FastAPI)                         │
│         AIS Ingestion → Redis Streams → Worker        │
│                    :8000                              │
└──────┬──────────────┬──────────────┬─────────────────┘
       ▼              ▼              ▼
   PostgreSQL      Redis          MinIO
   + PostGIS      Streams      (S3 storage)
    :5432          :6379        :9000
```

### Stack technique

| Composant | Technologie |
|---|---|
| Globe / Carte | MapLibre GL JS 5 + react-map-gl + deck.gl |
| Frontend | React 19 + Vite + TypeScript + Tailwind CSS 4 |
| State | Zustand (client) + TanStack Query (serveur) |
| Animations | Framer Motion |
| API | FastAPI (Python) |
| Temps réel | Redis Streams → SSE |
| BDD | PostgreSQL 16 + PostGIS |
| Object Storage | MinIO |

### Endpoints API

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/api/v1/vessels` | Liste des navires (filtre bbox) |
| GET | `/api/v1/vessels/{mmsi}` | Détail d'un navire |
| GET | `/api/v1/vessels/{mmsi}/track` | Trajectoire historique |
| GET | `/api/v1/stream/ais` | Flux SSE temps réel |

## Structure du projet

```
ultim/
├── frontend/               # React + Vite + MapLibre GL
│   ├── src/
│   │   ├── components/     # Globe, panels, layout
│   │   ├── stores/         # Zustand stores
│   │   ├── hooks/          # SSE, queries
│   │   ├── services/       # API client, SSE client
│   │   └── types/          # TypeScript types
│   └── Dockerfile
├── backend/                # FastAPI
│   ├── src/ultim/
│   │   ├── routes/         # REST + SSE endpoints
│   │   ├── models/         # SQLAlchemy + Pydantic
│   │   ├── services/       # AIS ingestion, Redis, worker
│   │   └── db/             # Session, migrations
│   └── Dockerfile
├── infra/
│   ├── docker-compose.deps.yml   # Dev dependencies
│   └── docker-compose.yml        # Full stack
├── Makefile
└── PLAN.md                 # Plan d'implémentation complet
```

## Commandes Make

| Commande | Description |
|---|---|
| `make deps` | Lance PostgreSQL + Redis + MinIO |
| `make deps-down` | Arrête l'infrastructure |
| `make api` | Lance le backend (dev, hot reload) |
| `make dev` | Lance le frontend (dev) |
| `make build` | Build frontend pour production |
| `make install` | Installe toutes les dépendances |
| `make up` | Lance la stack complète (Docker) |
| `make down` | Arrête la stack complète |

## Roadmap

- [x] **Phase 1** — Globe MapLibre + AIS temps réel + panneaux UI
- [ ] **Phase 2** — Pipeline Sentinel + détection navires YOLO
- [ ] **Phase 3** — Corrélation AIS/satellite, dark vessels, alertes
- [ ] **Phase 4** — Wake analysis, détection comportements
- [ ] **Phase 5** — Knowledge Graph + OpenSanctions
- [ ] **Phase 6** — Couche AI (Mistral, RAG, chat)
- [ ] **Phase 7** — Auth (Keycloak), ACL (OPA)
- [ ] **Phase 8** — Production (K8s, monitoring)

## License

[AGPL-3.0](LICENSE) — Voir le fichier [LICENSE](LICENSE) pour les détails.
