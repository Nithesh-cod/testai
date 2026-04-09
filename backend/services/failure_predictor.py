"""
ML Failure Predictor
Loads pre-trained model and generates failure probability predictions.
"""
import os
import joblib
import numpy as np
from typing import List, Dict, Any
from db.supabase_client import get_client

FEATURE_COLUMNS = [
    "historical_fail_rate",
    "flakiness_score",
    "code_change_delta",
    "test_age_days",
    "days_since_last_failure",
    "dependency_count",
    "avg_duration_ms",
    "retry_frequency",
]

class FailurePredictor:
    def __init__(self):
        model_path = os.path.join(os.path.dirname(__file__), "..", "ml", "models", "failure_model.pkl")
        self.model = None
        if os.path.exists(model_path):
            try:
                self.model = joblib.load(model_path)
            except Exception:
                pass

    async def predict_for_project(self, project_id: str) -> List[Dict]:
        supabase = get_client()
        test_cases = supabase.table("test_cases").select("id, title, created_at")\
            .eq("project_id", project_id).eq("status", "active").execute()

        if not test_cases.data:
            return []

        predictions = []
        for tc in test_cases.data:
            features = await self._extract_features(tc["id"], project_id)
            prob = self._predict(features)

            pred = {
                "project_id": project_id,
                "test_case_id": tc["id"],
                "failure_probability": round(prob, 4),
                "confidence": 0.80 if self.model else 0.50,
                "feature_importance": dict(zip(FEATURE_COLUMNS, features)),
                "model_version": "1.0.0",
                "prediction_horizon": "next_run"
            }
            supabase.table("failure_predictions").insert(pred).execute()
            predictions.append(pred)

        return predictions

    async def _extract_features(self, test_case_id: str, project_id: str) -> List[float]:
        supabase = get_client()
        results = supabase.table("test_results").select("status, duration_ms, retry_count")\
            .eq("test_case_id", test_case_id).limit(50).execute()
        data = results.data or []

        total = len(data)
        fail_rate = sum(1 for r in data if r["status"] == "failed") / max(total, 1)
        avg_dur = np.mean([r.get("duration_ms") or 0 for r in data]) if data else 0
        avg_retry = np.mean([r.get("retry_count") or 0 for r in data]) if data else 0

        flaky_data = supabase.table("flaky_test_analysis").select("flakiness_score")\
            .eq("test_case_id", test_case_id).execute()
        flakiness = flaky_data.data[0]["flakiness_score"] if flaky_data.data else 0.0

        return [fail_rate, flakiness, 0.0, 30.0, 7.0, 0, float(avg_dur), float(avg_retry)]

    def _predict(self, features: List[float]) -> float:
        if self.model:
            try:
                prob = self.model.predict_proba([features])[0][1]
                return float(prob)
            except Exception:
                pass
        # Heuristic fallback
        fail_rate, flakiness = features[0], features[1]
        return min((fail_rate * 0.6 + flakiness * 0.4), 1.0)
