.PHONY: dev dev-frontend dev-backend install test docker-up docker-down

dev-frontend:
	cd frontend && npm run dev

dev-backend:
	cd backend && uvicorn main:app --reload --port 8000

install-frontend:
	cd frontend && npm install

install-backend:
	cd backend && pip install -r requirements.txt && python -m playwright install

install: install-frontend install-backend

test:
	cd backend && pytest tests/ -v

docker-up:
	cd docker && docker-compose up --build

docker-down:
	cd docker && docker-compose down

train-model:
	cd ml-training && python scripts/preprocess.py && python scripts/train.py

lint:
	cd backend && python -m flake8 . --max-line-length=120 --exclude=__pycache__
