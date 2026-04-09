# TestAI — AI-Powered Testing Automation System

A production-grade testing automation platform with AI test generation, self-healing selectors, flaky test detection, and ML failure prediction.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS (Glassmorphism UI + Parallax) |
| Backend | FastAPI (Python 3.12) + Uvicorn |
| Database | Supabase (PostgreSQL + Auth + RLS) |
| AI | OpenAI GPT-4o for test generation |
| ML | scikit-learn GradientBoosting failure predictor |
| Testing | Playwright, Cypress, Jest, Appium |

## Quick Start

### 1. Install dependencies

```bash
# Frontend
cd frontend && npm install

# Backend
cd backend && pip install -r requirements.txt
python -m playwright install
```

### 2. Configure environment

**`frontend/.env`**
```
VITE_SUPABASE_URL=https://rvvqwqbuwelpdwhnimll.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
VITE_API_BASE_URL=http://localhost:8000/api
```

**`backend/.env`**
```
SUPABASE_URL=https://rvvqwqbuwelpdwhnimll.supabase.co
SUPABASE_SERVICE_KEY=<your-service-role-key>
OPENAI_API_KEY=<your-openai-key>
JWT_SECRET=<random-secret>
```

### 3. Database setup

Run SQL files in your Supabase SQL editor in order:
1. `database/00_init_schema.sql`
2. `database/01_rls_policies.sql`
3. `database/02_functions.sql`
4. `database/03_seed_data.sql` (optional demo data)

### 4. Start dev servers

```bash
# Terminal 1 — Backend
cd backend && uvicorn main:app --reload --port 8000

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Open: http://localhost:5173

## Features

| Feature | Description |
|---------|-------------|
| AI Test Generation | Paste requirements → GPT-4o generates Playwright/Cypress/Jest tests |
| Self-Healing | Auto-repairs broken selectors using CSS / ARIA / text strategies |
| Flaky Detection | Statistical analysis ranks tests by flakiness score (0–100%) |
| ML Prediction | GradientBoosting predicts failure probability before each run |
| Live Execution | WebSocket-streamed real-time test execution logs |
| Glassmorphism UI | Dark-native design with parallax hero and neon accents |

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login + JWT |
| POST | `/api/generator/from-requirements` | AI test generation |
| GET  | `/api/generator/test-cases/{project_id}` | List test cases |
| POST | `/api/executor/run` | Start test run |
| WS   | `/api/executor/ws/{run_id}` | Live execution logs |
| GET  | `/api/healing/events/{project_id}` | Self-healing events |
| GET  | `/api/flaky/list/{project_id}` | Ranked flaky tests |
| GET  | `/api/predictions/{project_id}` | ML failure predictions |
| GET  | `/api/reports/summary/{project_id}` | Executive summary |

## Docker

```bash
cd docker
docker-compose up --build
```

## ML Training

```bash
cd ml-training
python scripts/preprocess.py data/raw/test_results.csv
python scripts/train.py
python scripts/evaluate.py
```

## Project Structure

```
testing-automation-system/
├── frontend/        React + Vite + Tailwind
├── backend/         FastAPI + Python services + ML models
├── database/        Supabase SQL migrations
├── ml-training/     Standalone ML training pipeline
├── docker/          Docker + docker-compose
└── docs/            Architecture + API reference
```

## Supabase Project

- **Project ID:** `rvvqwqbuwelpdwhnimll`
- **URL:** `https://rvvqwqbuwelpdwhnimll.supabase.co`
