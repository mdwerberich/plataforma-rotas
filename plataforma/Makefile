.PHONY: up down restart logs build seed shell-backend shell-db clean

up:
	docker-compose up -d

down:
	docker-compose down

restart:
	docker-compose restart

logs:
	docker-compose logs -f

build:
	docker-compose build --no-cache

seed:
	docker-compose exec backend python -m app.seed.seed_data

shell-backend:
	docker-compose exec backend bash

shell-db:
	docker-compose exec db psql -U rotas -d rotas_db

clean:
	docker-compose down -v --remove-orphans
