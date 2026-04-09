"""Evaluate trained ML models."""
import joblib
import pandas as pd
from sklearn.metrics import classification_report, roc_auc_score, confusion_matrix
from ml.train_failure_model import FEATURE_COLUMNS

def evaluate_model(model_path: str, test_data_path: str):
    model = joblib.load(model_path)
    df = pd.read_csv(test_data_path).dropna(subset=FEATURE_COLUMNS + ["will_fail"])
    X = df[FEATURE_COLUMNS]
    y = df["will_fail"].astype(int)

    y_pred = model.predict(X)
    y_prob = model.predict_proba(X)[:, 1]

    print("=== Model Evaluation ===")
    print(classification_report(y, y_pred))
    print(f"ROC-AUC: {roc_auc_score(y, y_prob):.4f}")
    print("Confusion Matrix:")
    print(confusion_matrix(y, y_pred))
    return {"roc_auc": roc_auc_score(y, y_prob)}
