# System Architecture

## Component Diagram

```
┌──────────────────────────────────────────┐
│          React Frontend (Vite)            │
│  Landing · Dashboard · Generator          │
│  Executor · Healing · Flaky · Reports    │
└───────────────────┬──────────────────────┘
                    │ REST API + WebSocket
┌───────────────────▼──────────────────────┐
│           FastAPI Backend (Python)        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│  │AI Genera-│ │Playwright│ │Self-     │ │
│  │   tor    │ │Executor  │ │Healer    │ │
│  └──────────┘ └──────────┘ └──────────┘ │
│  ┌──────────┐ ┌──────────┐              │
│  │  Flaky   │ │ Failure  │              │
│  │Detector  │ │Predictor │              │
│  └──────────┘ └──────────┘              │
└───────────────────┬──────────────────────┘
                    │ Supabase SDK
┌───────────────────▼──────────────────────┐
│                Supabase                   │
│  PostgreSQL + RLS · Auth · Storage       │
└──────────────────────────────────────────┘
```

## Data Flow

### Test Generation
1. User pastes requirements text in the Generator page
2. POST `/api/generator/from-requirements`
3. Backend parses requirement with GPT-4o → extracts intent, entities, edge cases
4. GPT-4o generates scenarios + executable code per test type
5. Records saved to `test_cases` table in Supabase
6. Frontend renders test list with confidence scores + Monaco code editor

### Test Execution
1. User selects browser/environment and clicks Run
2. POST `/api/executor/run` → creates `test_runs` record
3. Frontend opens WebSocket connection to `/api/executor/ws/{run_id}`
4. Backend streams log events as JSON (`{type, message, level}`)
5. Results written to `test_results` table
6. Dashboard updates via Supabase Realtime

### Self-Healing
1. Test fails with "element not found" error
2. Backend captures current DOM snapshot
3. Tries healing strategies in order: CSS simplification → XPath → ARIA label → text content
4. Successful heal logged to `healing_events` with `status=pending`
5. Frontend shows side-by-side selector diff (red → green)
6. Human approves or rejects the change

### ML Failure Prediction
1. Feature extractor reads last 50 results per test from `test_results`
2. Features: fail rate, flakiness score, avg duration, retry frequency, etc.
3. GradientBoostingClassifier outputs failure probability (0.0–1.0)
4. Predictions stored in `failure_predictions`
5. Dashboard shows risk gauge — tests above 70% flagged as high risk
