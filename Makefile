.PHONY: up down stop logs test.component test.e2e test lint build

up:
	docker compose up --build -d
	make logs

down:
	docker compose down -v --remove-orphans

stop:
	docker compose stop

logs:
	docker compose logs -f app-frontend

test.component:
	docker compose -f docker-compose-test.yml run -T cypress cypress run --component

test.e2e:
	docker compose -f docker-compose-test.yml up cypress

test:
	make test.component
	make test.e2e

lint:
	docker compose exec app-frontend npm run lint:fix

build:
	docker compose exec app-frontend npm run build