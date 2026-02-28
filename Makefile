.PHONY: deps deps-down api dev build clean

# Infrastructure
deps:
	docker compose -f infra/docker-compose.deps.yml up -d

deps-down:
	docker compose -f infra/docker-compose.deps.yml down

# Backend
api:
	cd backend && uv run uvicorn ultim.main:app --reload --host 0.0.0.0 --port 8000

migrate:
	cd backend && uv run alembic upgrade head

# Frontend
dev:
	cd frontend && pnpm dev

build:
	cd frontend && pnpm build

# Full stack (Docker)
up:
	docker compose -f infra/docker-compose.yml up -d

down:
	docker compose -f infra/docker-compose.yml down

# Install dependencies
install:
	cd frontend && pnpm install
	cd backend && uv sync

clean:
	cd frontend && rm -rf node_modules dist
	cd backend && rm -rf .venv
