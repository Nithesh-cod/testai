"""
ML Model: Test Failure Predictor
Gradient Boosted Trees trained on historical test execution data.
"""
import pandas as pd
import numpy as np
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report, roc_auc_score
import joblib, os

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

def train_model(data_path: str, output_path: str = "ml/models/failure_model.pkl"):
    df = pd.read_csv(data_path)
    df = df.dropna(subset=FEATURE_COLUMNS + ["will_fail"])

    X = df[FEATURE_COLUMNS]
    y = df["will_fail"].astype(int)

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("clf", GradientBoostingClassifier(
            n_estimators=200,
            learning_rate=0.1,
            max_depth=4,
            random_state=42
        ))
    ])

    pipeline.fit(X_train, y_train)

    y_pred = pipeline.predict(X_test)
    y_prob = pipeline.predict_proba(X_test)[:, 1]

    print(classification_report(y_test, y_pred))
    print(f"ROC-AUC: {roc_auc_score(y_test, y_prob):.4f}")

    cv_scores = cross_val_score(pipeline, X, y, cv=5, scoring="roc_auc")
    print(f"CV ROC-AUC: {cv_scores.mean():.4f} +/- {cv_scores.std():.4f}")

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    joblib.dump(pipeline, output_path)
    print(f"Model saved to {output_path}")
    return pipeline

if __name__ == "__main__":
    import sys
    data_path = sys.argv[1] if len(sys.argv) > 1 else "../ml-training/data/processed/features.csv"
    train_model(data_path)
