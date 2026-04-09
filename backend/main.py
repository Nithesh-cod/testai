from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import generator, executor, healing, flaky, predictions, reports, auth
import uvicorn

app = FastAPI(
    title="AI Testing Automation API",
    version="1.0.0",
    description="AI-powered test generation, execution, and self-healing platform"
)

import os

_raw_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://localhost:3000"
)
ALLOWED_ORIGINS = [o.strip() for o in _raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"https://.*\.vercel\.app",   # allow ALL vercel preview URLs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router,        prefix="/api/auth",        tags=["Auth"])
app.include_router(generator.router,   prefix="/api/generator",   tags=["Generator"])
app.include_router(executor.router,    prefix="/api/executor",    tags=["Executor"])
app.include_router(healing.router,     prefix="/api/healing",     tags=["Healing"])
app.include_router(flaky.router,       prefix="/api/flaky",       tags=["Flaky Tests"])
app.include_router(predictions.router, prefix="/api/predictions", tags=["ML Predictions"])
app.include_router(reports.router,     prefix="/api/reports",     tags=["Reports"])

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
