"""Feature engineering for ML failure prediction model."""
import pandas as pd
import numpy as np
from typing import List, Dict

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

def extract_features(test_history: pd.DataFrame) -> pd.DataFrame:
    """Extract ML features from raw test execution history."""
    features = []

    for test_id, group in test_history.groupby("test_case_id"):
        group = group.sort_values("executed_at")
        total = len(group)
        failures = len(group[group["status"] == "failed"])
        flaky = len(group[group["status"] == "flaky"])

        fail_rate = failures / max(total, 1)
        flakiness = (failures + flaky) / max(total, 1)

        if len(group["duration_ms"].dropna()) > 0:
            avg_dur = float(group["duration_ms"].mean())
        else:
            avg_dur = 0.0

        retry_freq = float(group["retry_count"].mean()) if "retry_count" in group.columns else 0.0

        last_fail_idx = group[group["status"] == "failed"].index
        if len(last_fail_idx) > 0:
            last_fail = group.loc[last_fail_idx[-1], "executed_at"]
            days_since = (pd.Timestamp.now() - pd.Timestamp(last_fail)).days
        else:
            days_since = 999

        features.append({
            "test_case_id": test_id,
            "historical_fail_rate": fail_rate,
            "flakiness_score": flakiness,
            "code_change_delta": 0,
            "test_age_days": 30,
            "days_since_last_failure": days_since,
            "dependency_count": 0,
            "avg_duration_ms": avg_dur,
            "retry_frequency": retry_freq,
        })

    return pd.DataFrame(features)
